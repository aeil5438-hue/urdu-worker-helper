package com.kongbomin.woodmemo.autoopen

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import androidx.core.content.ContextCompat

/** 재부팅·앱 업데이트 뒤에도 켜 둔 "잠금 해제 자동 열기" 서비스를 다시 살린다. */
class UnlockAutoOpenBootReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent?) {
    try {
      val action = intent?.action ?: return
      if (action != Intent.ACTION_BOOT_COMPLETED && action != Intent.ACTION_MY_PACKAGE_REPLACED) return
      if (!AutoOpenPrefs.isEnabled(context)) return
      if (!AutoOpenPrefs.canDrawOverlays(context)) return
      ContextCompat.startForegroundService(context, Intent(context, UnlockAutoOpenService::class.java))
    } catch (t: Throwable) {
      // 백그라운드 시작이 막혀도 앱이 죽지 않도록 넘어간다. 앱을 열면 설정에서 다시 켤 수 있다.
    }
  }
}
