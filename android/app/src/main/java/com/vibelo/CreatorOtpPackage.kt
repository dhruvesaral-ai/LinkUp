package com.vibelo

import android.app.Activity
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import androidx.core.content.ContextCompat
import androidx.core.content.IntentCompat
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.BaseActivityEventListener
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.UiThreadUtil
import com.facebook.react.uimanager.ViewManager
import com.google.android.gms.auth.api.phone.SmsRetriever
import com.google.android.gms.common.api.CommonStatusCodes
import com.google.android.gms.common.api.Status

class CreatorOtpPackage : ReactPackage {
  override fun createNativeModules(context: ReactApplicationContext): List<NativeModule> =
    listOf(CreatorOtpModule(context))

  override fun createViewManagers(context: ReactApplicationContext): List<ViewManager<*, *>> =
    emptyList()
}

private class CreatorOtpModule(private val context: ReactApplicationContext) :
  ReactContextBaseJavaModule(context) {
  private var nextConsentRequest = 9481
  private var activeConsentRequest: Int? = null
  private var pending: Promise? = null
  private var receiver: BroadcastReceiver? = null

  private val activityListener = object : BaseActivityEventListener() {
    override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
      if (requestCode != activeConsentRequest) return
      val code = if (resultCode == Activity.RESULT_OK) {
        val message = data?.getStringExtra(SmsRetriever.EXTRA_SMS_MESSAGE).orEmpty()
        Regex("(?<![A-Za-z0-9])[0-9]{4}(?![A-Za-z0-9])").findAll(message).singleOrNull()?.value
      } else {
        null
      }
      finish(code)
    }
  }

  init {
    context.addActivityEventListener(activityListener)
  }

  override fun getName() = "CreatorOtpConsent"

  @ReactMethod
  fun listen(result: Promise) = UiThreadUtil.runOnUiThread {
    finish(null)
    pending = result
    val listener = object : BroadcastReceiver() {
      override fun onReceive(receivingContext: Context, intent: Intent) {
        val status = IntentCompat.getParcelableExtra(intent, SmsRetriever.EXTRA_STATUS, Status::class.java)
        val consent = IntentCompat.getParcelableExtra(intent, SmsRetriever.EXTRA_CONSENT_INTENT, Intent::class.java)
        val activity = getCurrentActivity()
        if (status?.statusCode != CommonStatusCodes.SUCCESS || consent == null || activity == null) {
          finish(null)
          return
        }
        try {
          unregisterReceiver()
          val requestCode = nextConsentRequest++
          activeConsentRequest = requestCode
          activity.startActivityForResult(consent, requestCode)
        } catch (_: RuntimeException) {
          finish(null)
        }
      }
    }
    try {
      ContextCompat.registerReceiver(
        context, listener, IntentFilter(SmsRetriever.SMS_RETRIEVED_ACTION),
        SmsRetriever.SEND_PERMISSION, null, ContextCompat.RECEIVER_EXPORTED,
      )
      receiver = listener
      SmsRetriever.getClient(context).startSmsUserConsent(null).addOnFailureListener {
        if (pending === result) finish(null)
      }
    } catch (_: RuntimeException) {
      finish(null)
    }
  }

  @ReactMethod
  fun stop() = UiThreadUtil.runOnUiThread { finish(null) }

  private fun unregisterReceiver() {
    receiver?.let(context::unregisterReceiver)
    receiver = null
  }

  private fun finish(code: String?) {
    unregisterReceiver()
    activeConsentRequest = null
    val result = pending
    pending = null
    result?.resolve(code)
  }

  override fun invalidate() {
    context.removeActivityEventListener(activityListener)
    stop()
    super.invalidate()
  }
}
