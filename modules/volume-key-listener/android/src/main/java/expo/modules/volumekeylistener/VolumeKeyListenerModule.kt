package expo.modules.volumekeylistener

import android.app.Activity
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class VolumeKeyListenerModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("VolumeKeyListener")

    Events("onVolumeKeyPress", "onFloatingStateChange")

    Function("setEnabled") { enabled: Boolean ->
      VolumeKeyBridge.isEnabled = enabled
    }

    Function("setImmersiveMode") { enabled: Boolean ->
      val activity: Activity = appContext.currentActivity ?: return@Function
      activity.runOnUiThread {
        val window = activity.window ?: return@runOnUiThread
        val controller = WindowCompat.getInsetsController(window, window.decorView)
        if (enabled) {
          controller.systemBarsBehavior =
            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
          controller.hide(WindowInsetsCompat.Type.navigationBars())
        } else {
          controller.show(WindowInsetsCompat.Type.navigationBars())
        }
      }
    }

    Function("hasOverlayPermission") {
      val ctx = appContext.reactContext ?: return@Function false
      FloatingOverlayManager.canDrawOverlays(ctx)
    }

    Function("requestOverlayPermission") {
      val ctx = appContext.reactContext
      if (ctx != null) {
        FloatingOverlayManager.openOverlayPermissionSettings(ctx)
      }
    }

    Function("showFloatingOverlay") { count: Int, target: Int, zikirId: Int, zikirName: String, hapticsIntensity: String, isNightMode: Boolean, accentColorHex: String ->
      val ctx = appContext.reactContext ?: return@Function false
      FloatingOverlayManager.show(
        ctx,
        count,
        target,
        zikirId,
        zikirName,
        hapticsIntensity,
        isNightMode,
        accentColorHex
      )
    }

    Function("hideFloatingOverlay") {
      val ctx = appContext.reactContext
      if (ctx != null) {
        FloatingOverlayManager.hide(ctx)
      }
    }

    Function("getFloatingState") {
      val ctx = appContext.reactContext ?: return@Function mapOf(
        "count" to 0,
        "zikirId" to -1,
        "dirty" to false,
        "isShowing" to false
      )
      FloatingOverlayManager.getSyncedState(ctx)
    }

    Function("clearFloatingDirty") {
      val ctx = appContext.reactContext
      if (ctx != null) {
        FloatingOverlayManager.clearDirty(ctx)
      }
    }

    Function("minimizeApp") {
      appContext.currentActivity?.moveTaskToBack(true)
    }

    OnCreate {
      VolumeKeyBridge.listener = { direction ->
        sendEvent("onVolumeKeyPress", mapOf("direction" to direction))
      }
      FloatingOverlayManager.onStateChanged = { count, isOpen ->
        sendEvent("onFloatingStateChange", mapOf("count" to count, "isShowing" to isOpen))
      }
    }

    OnDestroy {
      VolumeKeyBridge.isEnabled = false
      VolumeKeyBridge.listener = null
      FloatingOverlayManager.onStateChanged = null
    }
  }
}

