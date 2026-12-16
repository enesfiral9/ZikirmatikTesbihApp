package expo.modules.volumekeylistener

import android.view.KeyEvent

/**
 * MainActivity'den gelen fiziksel ses açma/kapama tuşu olaylarını yakalar.
 * Dinleme aktifken ses seviyesi değişmez ve sistem ses çubuğu görünmez.
 */
object VolumeKeyBridge {
  @Volatile
  var isEnabled: Boolean = false

  @Volatile
  var listener: ((String) -> Unit)? = null

  fun handleKeyEvent(event: KeyEvent): Boolean {
    val activeListener = listener
    if (!isEnabled || activeListener == null) return false

    val keyCode = event.keyCode
    if (keyCode != KeyEvent.KEYCODE_VOLUME_UP && keyCode != KeyEvent.KEYCODE_VOLUME_DOWN) {
      return false
    }

    // Basılı tutulduğunda tekrarlayan olayları yoksay; yalnızca ilk basışta say
    if (event.action == KeyEvent.ACTION_DOWN && event.repeatCount == 0) {
      val direction = if (keyCode == KeyEvent.KEYCODE_VOLUME_UP) "up" else "down"
      activeListener.invoke(direction)
    }
    return true
  }
}

