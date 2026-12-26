package com.kongbomin.woodmemo.autoopen

import android.app.ActivityOptions
import android.app.KeyguardManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.SystemClock
import com.kongbomin.woodmemo.MainActivity

/** 잠금이 풀렸을 때 우드 메모 화면을 앞으로 불러온다. 어떤 실패도 밖으로 던지지 않는다. */
object AutoOpenLauncher {
  private const val DEBOUNCE_MS = 1500L
  private const val REQUEST_CODE = 4101

  // v1.3.3: 예전에는 SystemClock.elapsedRealtime() 값을 SharedPreferences 에 저장해 비교했는데,
  // 재부팅하면 elapsedRealtime 이 0 부터 다시 시작해 저장값(이전 가동 시간)보다 항상 작아져
  // "now - lastLaunch < 1500" 조건이 이전 가동 시간만큼 참이 되어 자동 열기가 100% 막혔다.
  // 중복 방지는 메모리 변수로만 하고, 재부팅하면 0 으로 초기화되게 한다.
  @Volatile
  private var lastLaunchElapsed = 0L

  fun launchIfAble(context: Context) {
    try {
      if (!AutoOpenPrefs.isEnabled(context)) return
      if (!AutoOpenPrefs.canDrawOverlays(context)) return

      val km = context.getSystemService(Context.KEYGUARD_SERVICE) as? KeyguardManager
      if (km != null && km.isKeyguardLocked) return

      // 이미 우드 메모 화면이 보이고 있으면 다시 띄우지 않는다.
      if (MainActivity.isActivityVisible) return

      // 잠금 해제 방송이 짧은 시간에 여러 번 올 때는 한 번만 연다.
      val now = SystemClock.elapsedRealtime()
      val diff = now - lastLaunchElapsed
      if (diff in 0 until DEBOUNCE_MS) return
      lastLaunchElapsed = now

      val intent = Intent(context, MainActivity::class.java).apply {
        action = Intent.ACTION_MAIN
        addCategory(Intent.CATEGORY_LAUNCHER)
        addFlags(
          Intent.FLAG_ACTIVITY_NEW_TASK or
            Intent.FLAG_ACTIVITY_SINGLE_TOP or
            Intent.FLAG_ACTIVITY_REORDER_TO_FRONT
        )
      }

      // Android 14+(API 34) 백그라운드 Activity 시작 제한(BAL) 대응:
      // "다른 앱 위에 표시" 권한이 있으면 PendingIntent + BAL 허용 옵션으로 먼저 시도하고,
      // 실패하면 일반 startActivity 로 폴백한다.
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
        val launched = try {
          val pi = PendingIntent.getActivity(
            context,
            REQUEST_CODE,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
          )
          val options = ActivityOptions.makeBasic().apply {
            setPendingIntentBackgroundActivityStartMode(
              ActivityOptions.MODE_BACKGROUND_ACTIVITY_START_ALLOWED
            )
          }.toBundle()
          pi.send(context, 0, null, null, null, null, options)
          true
        } catch (t: Throwable) {
          false
        }
        if (launched) return
      }

      try {
        context.startActivity(intent)
      } catch (t: Throwable) {
        // 백그라운드 시작이 막히면 이번 시도는 실패로 끝낸다. 다음 잠금 해제 때 다시 시도한다.
      }
    } catch (t: Throwable) {
      // 자동 열기 실패 때문에 앱이 죽는 일이 없도록 조용히 넘어간다.
    }
  }
}
