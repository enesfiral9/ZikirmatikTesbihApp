import AVFoundation
import ExpoModulesCore
import MediaPlayer
import UIKit

public class VolumeKeyListenerModule: Module {
  private var isEnabled = false
  private var volumeObserver: NSKeyValueObservation?
  private var previousVolume: Float = 0.5
  private var isAdjustingProgrammatically = false
  private var hiddenVolumeView: MPVolumeView?

  public func definition() -> ModuleDefinition {
    Name("VolumeKeyListener")

    Events("onVolumeKeyPress", "onFloatingStateChange")

    Function("setEnabled") { (enabled: Bool) in
      DispatchQueue.main.async {
        self.setListeningEnabled(enabled)
      }
    }

    Function("setImmersiveMode") { (_: Bool) in
      // iOS hides home indicator via view controller preferences; no-op stub for API parity
    }

    Function("hasOverlayPermission") {
      return false
    }

    Function("requestOverlayPermission") {}

    Function("showFloatingOverlay") { (_: Int, _: Int, _: Int, _: String, _: String, _: Bool, _: String) in
      return false
    }

    Function("hideFloatingOverlay") {}

    Function("getFloatingState") {
      return ["count": 0, "zikirId": -1, "dirty": false, "isShowing": false]
    }

    Function("clearFloatingDirty") {}

    Function("minimizeApp") {}

    OnDestroy {
      DispatchQueue.main.async {
        self.setListeningEnabled(false)
      }
    }
  }

  private func setListeningEnabled(_ enabled: Bool) {
    if isEnabled == enabled { return }
    isEnabled = enabled

    if enabled {
      startObservingVolume()
    } else {
      stopObservingVolume()
    }
  }

  private func startObservingVolume() {
    let session = AVAudioSession.sharedInstance()
    do {
      try session.setCategory(.ambient, options: [.mixWithOthers])
      try session.setActive(true)
    } catch {
      return
    }

    previousVolume = session.outputVolume
    attachHiddenVolumeView()
    clampVolumeAwayFromEdges(current: previousVolume)

    volumeObserver = session.observe(\.outputVolume, options: [.new, .old]) { [weak self] _, change in
      guard let self = self, self.isEnabled, !self.isAdjustingProgrammatically else { return }
      guard let newVol = change.newValue else { return }

      let direction = newVol >= self.previousVolume ? "up" : "down"
      self.previousVolume = newVol
      self.sendEvent("onVolumeKeyPress", ["direction": direction])
      self.clampVolumeAwayFromEdges(current: newVol)
    }
  }

  private func stopObservingVolume() {
    volumeObserver?.invalidate()
    volumeObserver = nil
    hiddenVolumeView?.removeFromSuperview()
    hiddenVolumeView = nil
  }

  private func attachHiddenVolumeView() {
    guard hiddenVolumeView == nil,
          let windowScene = UIApplication.shared.connectedScenes.first as? UIWindowScene,
          let window = windowScene.windows.first else {
      return
    }
    let view = MPVolumeView(frame: CGRect(x: -1000, y: -1000, width: 1, height: 1))
    view.clipsToBounds = true
    window.addSubview(view)
    hiddenVolumeView = view
  }

  private func clampVolumeAwayFromEdges(current: Float) {
    let target: Float?
    if current >= 0.98 {
      target = 0.92
    } else if current <= 0.02 {
      target = 0.08
    } else {
      target = nil
    }
    guard let nextVol = target,
          let slider = hiddenVolumeView?.subviews.compactMap({ $0 as? UISlider }).first else {
      return
    }
    isAdjustingProgrammatically = true
    slider.value = nextVol
    previousVolume = nextVol
    DispatchQueue.main.asyncAfter(deadline: .now() + 0.08) {
      self.isAdjustingProgrammatically = false
    }
  }
}

