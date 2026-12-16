package expo.modules.volumekeylistener

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class VolumeKeyListenerModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("VolumeKeyListener")

    Events("onVolumeKeyPress")

    Function("setEnabled") { enabled: Boolean ->
      VolumeKeyBridge.isEnabled = enabled
    }

    OnCreate {
      VolumeKeyBridge.listener = { direction ->
        sendEvent("onVolumeKeyPress", mapOf("direction" to direction))
      }
    }

    OnDestroy {
      VolumeKeyBridge.isEnabled = false
      VolumeKeyBridge.listener = null
    }
  }
}

