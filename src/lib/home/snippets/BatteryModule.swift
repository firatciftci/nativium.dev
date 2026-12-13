import Nativium
import UIKit

final class BatteryModule: BatterySpec {
  @MainActor func level() async -> Double {
    let device = UIDevice.current
    device.isBatteryMonitoringEnabled = true
    return Double(device.batteryLevel)
  }
}
