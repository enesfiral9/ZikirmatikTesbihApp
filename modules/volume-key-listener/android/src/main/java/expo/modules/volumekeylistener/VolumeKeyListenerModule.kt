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

    Events("onVolumeKeyPress")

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

