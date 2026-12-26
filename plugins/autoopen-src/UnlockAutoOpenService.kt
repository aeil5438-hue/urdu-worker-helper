package com.kongbomin.woodmemo.autoopen

import android.app.KeyguardManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import androidx.core.app.NotificationCompat
import com.kongbomin.woodmemo.MainActivity

/**
 * "잠금 해제 시 자동 열기"가 켜져 있는 동안만 도는 가벼운 포그라운드 서비스.
 *
 * ACTION_USER_PRESENT 는 매니페스트 리시버로 받을 수 없는(Android 8+ 암시적 방송 제한) 방송이라
 * 살아 있는 서비스 안에서 런타임 리시버로 등록한다. v1.3.3 부터는 ACTION_SCREEN_ON 도 함께 받아
 * 지문·얼굴인식 즉시 해제나 잠금화면 없음/스와이프 모드처럼 USER_PRESENT 가 오지 않는 경우도
 * 180ms 뒤 잠금이 풀려 있으면 열어 준다. 모든 동작은 try/catch 로 감싸 권한이 없거나 시작이
 * 막혀도 앱 자체는 절대 죽지 않게 한다.
 */
class UnlockAutoOpenService : Service() {

  private var unlockReceiver: BroadcastReceiver? = null
  private val mainHandler = Handler(Looper.getMainLooper())
  private val screenOnCheck = Runnable {
    try {
      val km = getSystemService(Context.KEYGUARD_SERVICE) as? KeyguardManager
      if (km == null || !km.isKeyguardLocked) {
        AutoOpenLauncher.launchIfAble(this@UnlockAutoOpenService)
      }
    } catch (t: Throwable) {
    }
  }

  override fun onCreate() {
    super.onCreate()
    isRunning = true
    try {
      val filter = IntentFilter(Intent.ACTION_USER_PRESENT)
      filter.addAction(Intent.ACTION_SCREEN_ON)
      val receiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
          try {
            when (intent?.action) {
              Intent.ACTION_USER_PRESENT -> AutoOpenLauncher.launchIfAble(this@UnlockAutoOpenService)
              Intent.ACTION_SCREEN_ON ->
                mainHandler.postDelayed(screenOnCheck, SCREEN_ON_DELAY_MS)
            }
          } catch (t: Throwable) {
          }
        }
      }
      unlockReceiver = receiver
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        registerReceiver(receiver, filter, Context.RECEIVER_EXPORTED)
      } else {
        registerReceiver(receiver, filter)
      }
    } catch (t: Throwable) {
      unlockReceiver = null
    }
  }

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    try {
      if (intent != null && intent.action == ACTION_STOP) {
        AutoOpenPrefs.setEnabled(this, false)
        stopForegroundCompat()
        stopSelf()
        return START_NOT_STICKY
      }
      startForegroundCompat()
    } catch (t: Throwable) {
      // 안드로이드 12+ 백그라운드 시작 제한 등으로 실패해도 앱은 계속 돌아야 한다.
      try {
        stopSelf()
      } catch (inner: Throwable) {
      }
      return START_NOT_STICKY
    }
    return START_STICKY
  }

  override fun onDestroy() {
    isRunning = false
    try {
      mainHandler.removeCallbacks(screenOnCheck)
    } catch (t: Throwable) {
    }
    try {
      val r = unlockReceiver
      if (r != null) unregisterReceiver(r)
    } catch (t: Throwable) {
    }
    unlockReceiver = null
    super.onDestroy()
  }

  override fun onBind(intent: Intent?): IBinder? = null

  private fun startForegroundCompat() {
    createChannel()
    val openIntent = Intent(this, MainActivity::class.java).apply {
      action = Intent.ACTION_MAIN
      addCategory(Intent.CATEGORY_LAUNCHER)
      addFlags(
        Intent.FLAG_ACTIVITY_NEW_TASK or
          Intent.FLAG_ACTIVITY_SINGLE_TOP or
          Intent.FLAG_ACTIVITY_REORDER_TO_FRONT
      )
    }
    val piFlags = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    val openPi = PendingIntent.getActivity(this, 1, openIntent, piFlags)
    val stopPi = PendingIntent.getService(
      this,
      2,
      Intent(this, UnlockAutoOpenService::class.java).setAction(ACTION_STOP),
      piFlags
    )

    val notification = NotificationCompat.Builder(this, CHANNEL_ID)
      .setSmallIcon(android.R.drawable.ic_menu_edit)
      .setContentTitle("잠금 해제 자동 열기 켜짐")
      .setContentText("잠금을 풀면 우드 메모가 바로 열려요")
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setShowWhen(false)
      .setPriority(NotificationCompat.PRIORITY_LOW)
      .setCategory(NotificationCompat.CATEGORY_SERVICE)
      .setVisibility(NotificationCompat.VISIBILITY_PRIVATE)
      .setContentIntent(openPi)
      .addAction(0, "끄기", stopPi)
      .build()

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
    } else {
      startForeground(NOTIFICATION_ID, notification)
    }
  }

  private fun createChannel() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val manager = getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager ?: return
      if (manager.getNotificationChannel(CHANNEL_ID) == null) {
        val channel = NotificationChannel(
          CHANNEL_ID,
          "잠금 해제 자동 열기",
          NotificationManager.IMPORTANCE_LOW
        ).apply {
          description = "잠금을 풀 때 우드 메모를 자동으로 여는 동안 표시됩니다"
          setShowBadge(false)
        }
        manager.createNotificationChannel(channel)
      }
    }
  }

  private fun stopForegroundCompat() {
    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
        stopForeground(STOP_FOREGROUND_REMOVE)
      } else {
        @Suppress("DEPRECATION")
        stopForeground(true)
      }
    } catch (t: Throwable) {
    }
  }

  companion object {
    const val ACTION_STOP = "com.kongbomin.woodmemo.autoopen.ACTION_STOP"
    private const val CHANNEL_ID = "woodmemo_autoopen"
    private const val NOTIFICATION_ID = 4201
    private const val SCREEN_ON_DELAY_MS = 180L

    @Volatile
    var isRunning: Boolean = false
  }
}
