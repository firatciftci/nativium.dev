package com.example

import android.os.BatteryManager
import dev.nativium.specs.BatterySpec

class BatteryModule : BatterySpec() {
  override suspend fun level(): Double {
    val manager = context.getSystemService(BatteryManager::class.java)
    return manager.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY) / 100.0
  }
}
