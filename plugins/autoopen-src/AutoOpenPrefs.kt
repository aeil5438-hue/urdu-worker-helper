package com.kongbomin.woodmemo.autoopen

import android.content.Context
import android.os.Build
import android.provider.Settings

/** 잠금 해제 자동 열기 설정값과 권한 도우미. 서비스·리시버·네이티브 모듈이 함께 쓴다. */
object AutoOpenPrefs {
  const val NAME = "woodmemo_autoopen"
  const val KEY_ENABLED = "enabled"
  const val KEY_LAST_LAUNCH = "last_launch"

  fun prefs(context: Context) = context.getSharedPreferences(NAME, Context.MODE_PRIVATE)

  fun isEnabled(context: Context): Boolean =
    try {
      prefs(context).getBoolean(KEY_ENABLED, false)
    } catch (t: Throwable) {
      false
    }

  fun setEnabled(context: Context, enabled: Boolean) {
    try {
      prefs(context).edit().putBoolean(KEY_ENABLED, enabled).apply()
    } catch (t: Throwable) {
    }
  }

  fun lastLaunch(context: Context): Long =
    try {
      prefs(context).getLong(KEY_LAST_LAUNCH, 0L)
    } catch (t: Throwable) {
      0L
    }

  fun setLastLaunch(context: Context, value: Long) {
    try {
      prefs(context).edit().putLong(KEY_LAST_LAUNCH, value).apply()
    } catch (t: Throwable) {
    }
  }

  /** "다른 앱 위에 표시"(SYSTEM_ALERT_WINDOW) 허용 여부. 잠금 해제 직후 화면을 띄우는 데 꼭 필요하다. */
  fun canDrawOverlays(context: Context): Boolean =
    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) Settings.canDrawOverlays(context) else true
    } catch (t: Throwable) {
      false
    }
}
