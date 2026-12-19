package com.kongbomin.woodmemo.autoopen

import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.content.ContextCompat
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableMap

/**
 * 설정 시트의 "잠금 해제 시 자동 열기" 토글을 담당하는 네이티브 모듈.
 * 설정값은 SharedPreferences("woodmemo_autoopen")에 저장되고 서비스가 같은 값을 읽는다.
 */
class WoodMemoAutoOpenModule(reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = "WoodMemoAutoOpen"

  private fun status(): WritableMap {
    val ctx = reactApplicationContext
    val map = Arguments.createMap()
    map.putBoolean("enabled", AutoOpenPrefs.isEnabled(ctx))
    map.putBoolean("overlay", AutoOpenPrefs.canDrawOverlays(ctx))
    map.putBoolean("running", UnlockAutoOpenService.isRunning)
    map.putBoolean("notifications", hasNotificationPermission(ctx))
    map.putBoolean("needOverlay", AutoOpenPrefs.isEnabled(ctx) && !AutoOpenPrefs.canDrawOverlays(ctx))
    return map
  }

  private fun hasNotificationPermission(ctx: Context): Boolean =
    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        ctx.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
      } else {
        true
      }
    } catch (t: Throwable) {
      true
    }

  private fun startService(ctx: Context) {
    try {
      ContextCompat.startForegroundService(ctx, Intent(ctx, UnlockAutoOpenService::class.java))
    } catch (t: Throwable) {
    }
  }

  private fun stopService(ctx: Context) {
    try {
      ctx.stopService(Intent(ctx, UnlockAutoOpenService::class.java))
    } catch (t: Throwable) {
    }
  }

  /** 켜짐 + 권한이 갖춰졌으면 서비스를 켜고, 아니면 끈다. */
  private fun syncService(ctx: Context) {
    try {
      val want = AutoOpenPrefs.isEnabled(ctx) && AutoOpenPrefs.canDrawOverlays(ctx)
      if (want && !UnlockAutoOpenService.isRunning) {
        startService(ctx)
      } else if (!want && UnlockAutoOpenService.isRunning) {
        stopService(ctx)
      }
    } catch (t: Throwable) {
    }
  }

  @ReactMethod
  fun getStatus(promise: Promise) {
    try {
      syncService(reactApplicationContext)
      promise.resolve(status())
    } catch (t: Throwable) {
      try {
        promise.resolve(status())
      } catch (inner: Throwable) {
        promise.reject("status_failed", t)
      }
    }
  }

  @ReactMethod
  fun setEnabled(enabled: Boolean, promise: Promise) {
    val ctx = reactApplicationContext
    try {
      AutoOpenPrefs.setEnabled(ctx, enabled)
      if (enabled) syncService(ctx) else stopService(ctx)
      promise.resolve(status())
    } catch (t: Throwable) {
      promise.reject("set_failed", t)
    }
  }

  @ReactMethod
  fun openOverlaySettings(promise: Promise) {
    val ctx = reactApplicationContext
    try {
      val intent = Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + ctx.packageName))
      intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      ctx.startActivity(intent)
      promise.resolve(true)
    } catch (t: Throwable) {
      try {
        val fallback = Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION)
        fallback.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        ctx.startActivity(fallback)
        promise.resolve(true)
      } catch (t2: Throwable) {
        try {
          val details = Intent(
            Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
            Uri.parse("package:" + ctx.packageName)
          )
          details.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
          ctx.startActivity(details)
          promise.resolve(true)
        } catch (t3: Throwable) {
          promise.resolve(false)
        }
      }
    }
  }

  // 이벤트 이미터를 쓰지 않지만 구형 브리지 호환을 위해 빈 메서드를 둔다.
  @ReactMethod
  fun addListener(eventName: String) {
  }

  @ReactMethod
  fun removeListeners(count: Double) {
  }
}
