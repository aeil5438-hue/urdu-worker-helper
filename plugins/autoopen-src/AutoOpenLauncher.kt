package com.kongbomin.woodmemo.autoopen

import android.app.ActivityManager
import android.app.KeyguardManager
import android.content.Context
import android.content.Intent
import android.os.SystemClock
import com.kongbomin.woodmemo.MainActivity

/** 잠금이 풀렸을 때 우드 메모 화면을 앞으로 불러온다. 어떤 실패도 밖으로 던지지 않는다. */
object AutoOpenLauncher {
  private const val DEBOUNCE_MS = 1500L

  fun launchIfAble(context: Context) {
    try {
      if (!AutoOpenPrefs.isEnabled(context)) return
      if (!AutoOpenPrefs.canDrawOverlays(context)) return

      val km = context.getSystemService(Context.KEYGUARD_SERVICE) as? KeyguardManager
      if (km != null && km.isKeyguardLocked) return

      // 이미 우드 메모가 맨 앞에 떠 있으면 다시 띄우지 않는다.
      if (isAppInForeground(context)) return

      // 잠금 해제 방송이 짧은 시간에 여러 번 올 때는 한 번만 연다.
      val now = SystemClock.elapsedRealtime()
      if (now - AutoOpenPrefs.lastLaunch(context) < DEBOUNCE_MS) return
      AutoOpenPrefs.setLastLaunch(context, now)

      val intent = Intent(context, MainActivity::class.java).apply {
        action = Intent.ACTION_MAIN
        addCategory(Intent.CATEGORY_LAUNCHER)
        addFlags(
          Intent.FLAG_ACTIVITY_NEW_TASK or
            Intent.FLAG_ACTIVITY_SINGLE_TOP or
            Intent.FLAG_ACTIVITY_REORDER_TO_FRONT
        )
      }
      context.startActivity(intent)
    } catch (t: Throwable) {
      // 자동 열기 실패 때문에 앱이 죽는 일이 없도록 조용히 넘어간다.
    }
  }

  private fun isAppInForeground(context: Context): Boolean =
    try {
      val am = context.getSystemService(Context.ACTIVITY_SERVICE) as? ActivityManager ?: return false
      val procs = am.runningAppProcesses ?: return false
      var found = false
      for (p in procs) {
        if (p.processName == context.packageName &&
          p.importance == ActivityManager.RunningAppProcessInfo.IMPORTANCE_FOREGROUND
        ) {
          found = true
          break
        }
      }
      found
    } catch (t: Throwable) {
      false
    }
}
