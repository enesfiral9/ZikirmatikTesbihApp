package expo.modules.volumekeylistener

import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.provider.Settings
import android.text.TextUtils
import android.util.TypedValue
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView

/**
 * Diğer uygulamaların üzerinde yüzen mini Zikirmatik penceresini yönetir.
 * Sayaç artışlarını ve ayarları SharedPreferences'ta saklar; ana ekran geri döndüğünde senkronize edilir.
 */
object FloatingOverlayManager {
  private const val PREFS_NAME = "zikirmatik_floating_prefs"
  private const val KEY_COUNT = "floating_count"
  private const val KEY_TARGET = "floating_target"
  private const val KEY_ZIKIR_ID = "floating_zikir_id"
  private const val KEY_ZIKIR_NAME = "floating_zikir_name"
  private const val KEY_DIRTY = "floating_dirty"
  private const val KEY_HAPTICS = "floating_haptics"

  private val mainHandler = Handler(Looper.getMainLooper())
  private var overlayView: View? = null
  private var countTextView: TextView? = null
  private var targetTextView: TextView? = null

  var onStateChanged: ((count: Int, isOpen: Boolean) -> Unit)? = null

  fun canDrawOverlays(context: Context): Boolean {
    return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
      Settings.canDrawOverlays(context)
    } else {
      true
    }
  }

  fun openOverlayPermissionSettings(context: Context) {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
      val intent = Intent(
        Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
        Uri.parse("package:${context.packageName}")
      ).apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      }
      context.startActivity(intent)
    }
  }

  fun isShowing(): Boolean = overlayView != null

  fun getSyncedState(context: Context): Map<String, Any?> {
    val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    return mapOf(
      "count" to prefs.getInt(KEY_COUNT, 0),
      "zikirId" to prefs.getInt(KEY_ZIKIR_ID, -1),
      "dirty" to prefs.getBoolean(KEY_DIRTY, false),
      "isShowing" to isShowing()
    )
  }

  fun clearDirty(context: Context) {
    context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
      .edit()
      .putBoolean(KEY_DIRTY, false)
      .apply()
  }

  fun show(
    context: Context,
    count: Int,
    target: Int,
    zikirId: Int,
    zikirName: String,
    hapticsIntensity: String,
    isNightMode: Boolean,
    accentColorHex: String
  ): Boolean {
    val appCtx = context.applicationContext
    if (!canDrawOverlays(appCtx)) return false

    appCtx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
      .edit()
      .putInt(KEY_COUNT, count)
      .putInt(KEY_TARGET, target)
      .putInt(KEY_ZIKIR_ID, zikirId)
      .putString(KEY_ZIKIR_NAME, zikirName)
      .putString(KEY_HAPTICS, hapticsIntensity)
      .putBoolean(KEY_DIRTY, false)
      .apply()

    mainHandler.post {
      removeInternal(appCtx)
      createAndAttach(appCtx, count, target, zikirName, isNightMode, accentColorHex)
    }
    return true
  }

  fun hide(context: Context) {
    val appCtx = context.applicationContext
    mainHandler.post {
      removeInternal(appCtx)
    }
  }

  private fun removeInternal(context: Context) {
    val view = overlayView ?: return
    try {
      val wm = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
      wm.removeViewImmediate(view)
    } catch (_: Exception) {
      // ignore if already detached
    } finally {
      overlayView = null
      countTextView = null
      targetTextView = null
    }
  }

  private fun dp(context: Context, value: Float): Int {
    return TypedValue.applyDimension(
      TypedValue.COMPLEX_UNIT_DIP,
      value,
      context.resources.displayMetrics
    ).toInt()
  }

  private fun parseColorSafe(hex: String, fallback: Int): Int {
    return try {
      Color.parseColor(hex)
    } catch (_: Exception) {
      fallback
    }
  }

  @SuppressLint("ClickableViewAccessibility")
  private fun createAndAttach(
    context: Context,
    initialCount: Int,
    target: Int,
    zikirName: String,
    isNightMode: Boolean,
    accentColorHex: String
  ) {
    val wm = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
    val accentColor = parseColorSafe(accentColorHex, Color.parseColor("#5EC962"))

    val layoutFlag = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
    } else {
      @Suppress("DEPRECATION")
      WindowManager.LayoutParams.TYPE_PHONE
    }

    val params = WindowManager.LayoutParams(
      dp(context, 168f),
      WindowManager.LayoutParams.WRAP_CONTENT,
      layoutFlag,
      WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
        WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
      PixelFormat.TRANSLUCENT
    ).apply {
      gravity = Gravity.TOP or Gravity.START
      val dm = context.resources.displayMetrics
      x = dm.widthPixels - dp(context, 188f)
      y = dp(context, 140f)
    }

    // Ana kart
    val cardBg = GradientDrawable().apply {
      shape = GradientDrawable.RECTANGLE
      cornerRadius = dp(context, 22f).toFloat()
      setColor(Color.parseColor(if (isNightMode) "#0A0C0B" else "#161917"))
      setStroke(dp(context, 2f), accentColor)
    }

    val root = LinearLayout(context).apply {
      orientation = LinearLayout.VERTICAL
      background = cardBg
      elevation = dp(context, 12f).toFloat()
      setPadding(dp(context, 10f), dp(context, 8f), dp(context, 10f), dp(context, 10f))
    }

    // Üst çubuk: sürükleme alanı + büyüt (↗) + kapat (✕)
    val header = LinearLayout(context).apply {
      orientation = LinearLayout.HORIZONTAL
      gravity = Gravity.CENTER_VERTICAL
      setPadding(dp(context, 2f), 0, dp(context, 2f), dp(context, 6f))
    }

    val titleView = TextView(context).apply {
      text = if (zikirName.isNotBlank()) zikirName else "Zikirmatik"
      setTextColor(accentColor)
      setTextSize(TypedValue.COMPLEX_UNIT_SP, 11f)
      typeface = Typeface.DEFAULT_BOLD
      maxLines = 1
      ellipsize = TextUtils.TruncateAt.END
      layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
    }

    val expandBtn = createMiniHeaderBtn(context, "↗", Color.parseColor("#2A302C"), Color.WHITE) {
      val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
      val current = prefs.getInt(KEY_COUNT, initialCount)
      removeInternal(context)
      onStateChanged?.invoke(current, false)
      val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)?.apply {
        addFlags(
          Intent.FLAG_ACTIVITY_NEW_TASK or
            Intent.FLAG_ACTIVITY_REORDER_TO_FRONT or
            Intent.FLAG_ACTIVITY_SINGLE_TOP
        )
      }
      if (launchIntent != null) {
        context.startActivity(launchIntent)
      }
    }

    val closeBtn = createMiniHeaderBtn(context, "✕", Color.parseColor("#3B1C1C"), Color.parseColor("#FF8A80")) {
      val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
      val current = prefs.getInt(KEY_COUNT, initialCount)
      removeInternal(context)
      onStateChanged?.invoke(current, false)
    }
    (closeBtn.layoutParams as LinearLayout.LayoutParams).marginStart = dp(context, 5f)

    header.addView(titleView)
    header.addView(expandBtn)
    header.addView(closeBtn)
    root.addView(header)

    // Mini LCD ekran
    val lcdBg = GradientDrawable().apply {
      shape = GradientDrawable.RECTANGLE
      cornerRadius = dp(context, 10f).toFloat()
      setColor(Color.parseColor(if (isNightMode) "#0B1A0C" else "#B5C4A0"))
      setStroke(dp(context, 1.5f), Color.parseColor(if (isNightMode) "#1B2E17" else "#7E8E70"))
    }

    val lcdBox = LinearLayout(context).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER
      background = lcdBg
      setPadding(dp(context, 8f), dp(context, 5f), dp(context, 8f), dp(context, 5f))
      layoutParams = LinearLayout.LayoutParams(
        LinearLayout.LayoutParams.MATCH_PARENT,
        LinearLayout.LayoutParams.WRAP_CONTENT
      ).apply {
        bottomMargin = dp(context, 8f)
      }
    }

    val countTv = TextView(context).apply {
      text = initialCount.toString()
      typeface = Typeface.MONOSPACE
      setTypeface(Typeface.MONOSPACE, Typeface.BOLD)
      setTextSize(TypedValue.COMPLEX_UNIT_SP, 24f)
      setTextColor(if (isNightMode) accentColor else Color.parseColor("#1A2A12"))
      gravity = Gravity.CENTER
    }
    countTextView = countTv
    lcdBox.addView(countTv)

    if (target > 0) {
      val targetTv = TextView(context).apply {
        text = "$initialCount / $target"
        typeface = Typeface.MONOSPACE
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 10f)
        setTextColor(
          if (isNightMode) Color.argb(170, 255, 255, 255)
          else Color.argb(170, 26, 42, 18)
        )
        gravity = Gravity.CENTER
      }
      targetTextView = targetTv
      lcdBox.addView(targetTv)
    }

    root.addView(lcdBox)

    // Alt kontrol satırı: küçük -1 geri al + büyük +1 sayaç butonu
    val controlsRow = LinearLayout(context).apply {
      orientation = LinearLayout.HORIZONTAL
      gravity = Gravity.CENTER
      layoutParams = LinearLayout.LayoutParams(
        LinearLayout.LayoutParams.MATCH_PARENT,
        LinearLayout.LayoutParams.WRAP_CONTENT
      )
    }

    val undoSize = dp(context, 34f)
    val undoBg = GradientDrawable().apply {
      shape = GradientDrawable.OVAL
      setColor(Color.argb(24, 255, 255, 255))
      setStroke(dp(context, 1f), Color.argb(50, 255, 255, 255))
    }
    val undoBtn = TextView(context).apply {
      text = "−1"
      setTextColor(accentColor)
      setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
      typeface = Typeface.DEFAULT_BOLD
      gravity = Gravity.CENTER
      background = undoBg
      layoutParams = LinearLayout.LayoutParams(undoSize, undoSize).apply {
        marginEnd = dp(context, 10f)
      }
      setOnClickListener {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val cur = prefs.getInt(KEY_COUNT, initialCount)
        if (cur > 0) {
          val next = cur - 1
          prefs.edit().putInt(KEY_COUNT, next).putBoolean(KEY_DIRTY, true).apply()
          updateDisplay(next, target)
          vibrate(context, "light")
          onStateChanged?.invoke(next, true)
        }
      }
    }

    val tapSize = dp(context, 62f)
    val tapContainer = FrameLayout(context).apply {
      layoutParams = LinearLayout.LayoutParams(tapSize, tapSize)
    }

    val outerRing = GradientDrawable().apply {
      shape = GradientDrawable.OVAL
      setColor(Color.parseColor("#666666"))
    }
    val innerBtnBg = GradientDrawable(
      GradientDrawable.Orientation.TL_BR,
      intArrayOf(Color.parseColor("#F4F4F4"), Color.parseColor("#CFCFCF"))
    ).apply {
      shape = GradientDrawable.OVAL
      setStroke(dp(context, 2f), Color.parseColor("#9A9A9A"))
    }

    val tapBtn = TextView(context).apply {
      text = "+1"
      setTextColor(Color.parseColor("#1D1D1D"))
      setTextSize(TypedValue.COMPLEX_UNIT_SP, 18f)
      typeface = Typeface.DEFAULT_BOLD
      gravity = Gravity.CENTER
      background = innerBtnBg
      layoutParams = FrameLayout.LayoutParams(tapSize - dp(context, 8f), tapSize - dp(context, 8f)).apply {
        gravity = Gravity.CENTER
      }
    }
    tapContainer.background = outerRing
    tapContainer.addView(tapBtn)

    tapContainer.setOnTouchListener { v, event ->
      when (event.actionMasked) {
        MotionEvent.ACTION_DOWN -> {
          v.animate().scaleX(0.91f).scaleY(0.91f).setDuration(60).start()
          true
        }
        MotionEvent.ACTION_UP -> {
          v.animate().scaleX(1f).scaleY(1f).setDuration(100).start()
          val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
          val next = prefs.getInt(KEY_COUNT, initialCount) + 1
          val hapticsLevel = prefs.getString(KEY_HAPTICS, "medium") ?: "medium"
          prefs.edit().putInt(KEY_COUNT, next).putBoolean(KEY_DIRTY, true).apply()
          updateDisplay(next, target)
          if (target > 0 && next == target) {
            vibrateTargetReached(context, hapticsLevel)
          } else {
            vibrate(context, hapticsLevel)
          }
          onStateChanged?.invoke(next, true)
          true
        }
        MotionEvent.ACTION_CANCEL -> {
          v.animate().scaleX(1f).scaleY(1f).setDuration(100).start()
          true
        }
        else -> false
      }
    }

    controlsRow.addView(undoBtn)
    controlsRow.addView(tapContainer)
    root.addView(controlsRow)

    // Kart gövdesinden sürükleyerek taşıma
    var startX = 0
    var startY = 0
    var touchStartX = 0f
    var touchStartY = 0f
    root.setOnTouchListener { _, event ->
      when (event.actionMasked) {
        MotionEvent.ACTION_DOWN -> {
          startX = params.x
          startY = params.y
          touchStartX = event.rawX
          touchStartY = event.rawY
          true
        }
        MotionEvent.ACTION_MOVE -> {
          val dm = context.resources.displayMetrics
          val maxX = (dm.widthPixels - dp(context, 168f)).coerceAtLeast(0)
          val maxY = (dm.heightPixels - dp(context, 160f)).coerceAtLeast(0)
          params.x = (startX + (event.rawX - touchStartX).toInt()).coerceIn(0, maxX)
          params.y = (startY + (event.rawY - touchStartY).toInt()).coerceIn(0, maxY)
          try {
            wm.updateViewLayout(root, params)
          } catch (_: Exception) {
          }
          true
        }
        else -> false
      }
    }

    wm.addView(root, params)
    overlayView = root
  }

  private fun createMiniHeaderBtn(
    context: Context,
    label: String,
    bgColor: Int,
    textColor: Int,
    onClick: () -> Unit
  ): TextView {
    val size = dp(context, 24f)
    val bg = GradientDrawable().apply {
      shape = GradientDrawable.OVAL
      setColor(bgColor)
    }
    return TextView(context).apply {
      text = label
      setTextColor(textColor)
      setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
      typeface = Typeface.DEFAULT_BOLD
      gravity = Gravity.CENTER
      background = bg
      layoutParams = LinearLayout.LayoutParams(size, size)
      setOnClickListener { onClick() }
    }
  }

  private fun updateDisplay(count: Int, target: Int) {
    countTextView?.text = count.toString()
    if (target > 0) {
      targetTextView?.text = "$count / $target"
    }
  }

  private fun getVibrator(context: Context): Vibrator? {
    return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      context.getSystemService(VibratorManager::class.java)?.defaultVibrator
    } else {
      @Suppress("DEPRECATION")
      context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
    }
  }

  private fun vibrate(context: Context, intensity: String) {
    if (intensity == "off") return
    val vib = getVibrator(context) ?: return
    val duration = when (intensity) {
      "light" -> 18L
      "heavy" -> 42L
      else -> 28L
    }
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val amplitude = when (intensity) {
        "light" -> 90
        "heavy" -> 255
        else -> 170
      }
      vib.vibrate(VibrationEffect.createOneShot(duration, amplitude))
    } else {
      @Suppress("DEPRECATION")
      vib.vibrate(duration)
    }
  }

  @Suppress("DEPRECATION")
  private fun vibrateTargetReached(context: Context, intensity: String) {
    if (intensity == "off") return
    val vib = getVibrator(context) ?: return
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val pattern = longArrayOf(0, 70, 60, 70, 60, 120)
      val amps = intArrayOf(0, 200, 0, 200, 0, 255)
      vib.vibrate(VibrationEffect.createWaveform(pattern, amps, -1))
    } else {
      @Suppress("DEPRECATION")
      vib.vibrate(longArrayOf(0, 70, 60, 70, 60, 120), -1)
    }
  }
}
