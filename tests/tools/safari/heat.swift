import Cocoa
import WebKit
// heat <url> <seconds> <probe.js> [save.json]: the game in Safari's own engine in a small window off the screen. The probe says "MARK <name>" when a stretch
// begins and "END" when it is over; between the two this measures what the Mac's graphics chip, processor and memory use (in milliwatts, the
// whole Mac: compare with the stretch in which the game stands still) and the processor time of the page and of its graphics process.
let args = CommandLine.arguments
let lib = dlopen("/usr/lib/libIOReport.dylib", RTLD_NOW)
func sym<T>(_ n: String, _ t: T.Type) -> T { unsafeBitCast(dlsym(lib, n)!, to: t) }
let copyGroup = sym("IOReportCopyChannelsInGroup", (@convention(c) (CFString?, CFString?, UInt64, UInt64, UInt64) -> Unmanaged<CFMutableDictionary>?).self)
let subscribe = sym("IOReportCreateSubscription", (@convention(c) (UnsafeRawPointer?, CFMutableDictionary, UnsafeMutablePointer<Unmanaged<CFMutableDictionary>?>, UInt64, CFTypeRef?) -> UnsafeRawPointer?).self)
let sample = sym("IOReportCreateSamples", (@convention(c) (UnsafeRawPointer, CFMutableDictionary, CFTypeRef?) -> Unmanaged<CFDictionary>?).self)
let delta = sym("IOReportCreateSamplesDelta", (@convention(c) (CFDictionary, CFDictionary, CFTypeRef?) -> Unmanaged<CFDictionary>?).self)
let nameOf = sym("IOReportChannelGetChannelName", (@convention(c) (CFDictionary) -> Unmanaged<CFString>?).self)
let unitOf = sym("IOReportChannelGetUnitLabel", (@convention(c) (CFDictionary) -> Unmanaged<CFString>?).self)
let intOf = sym("IOReportSimpleGetIntegerValue", (@convention(c) (CFDictionary, Int32) -> Int64).self)
let chans = copyGroup("Energy Model" as CFString, nil, 0, 0, 0)!.takeRetainedValue()
var subbed: Unmanaged<CFMutableDictionary>? = nil
let sub = subscribe(nil, chans, &subbed, 0, nil)!
func energy() -> CFDictionary { sample(sub, subbed!.takeUnretainedValue(), nil)!.takeRetainedValue() }
func milliwatts(_ a: CFDictionary, _ b: CFDictionary, _ secs: Double) -> [String: Double] {
  var out: [String: Double] = [:]
  let d = delta(a, b, nil)!.takeRetainedValue() as NSDictionary
  for c in (d["IOReportChannels"] as? [NSDictionary]) ?? [] {
    let n = nameOf(c)?.takeUnretainedValue() as String? ?? "?", u = (unitOf(c)?.takeUnretainedValue() as String? ?? "").trimmingCharacters(in: .whitespaces)
    let k = u == "nJ" ? 1e-6 : u == "uJ" ? 1e-3 : 1
    out[n, default: 0] += Double(intOf(c, 0)) * k / secs
  }
  return out
}
/// milliseconds of processor time and millijoules a process has used so far
func used(_ pid: pid_t) -> (Double, Double) {
  var r = rusage_info_v6()
  let ok = withUnsafeMutablePointer(to: &r) { p in p.withMemoryRebound(to: rusage_info_t?.self, capacity: 1) { proc_pid_rusage(pid, RUSAGE_INFO_V6, $0) } }
  var tb = mach_timebase_info(); mach_timebase_info(&tb)
  return ok == 0 ? (Double(r.ri_user_time + r.ri_system_time) * Double(tb.numer) / Double(tb.denom) / 1e6, Double(r.ri_energy_nj) / 1e6) : (0, 0)
}
class D: NSObject, NSApplicationDelegate, WKScriptMessageHandler {
  var w: NSWindow!, v: WKWebView!, mark: (String, Date, CFDictionary, (Double, Double), (Double, Double))?
  func pid(_ k: String) -> pid_t { v.responds(to: NSSelectorFromString(k)) ? pid_t((v.value(forKey: k) as? Int) ?? 0) : 0 }
  func applicationDidFinishLaunching(_ n: Notification) {
    let c = WKWebViewConfiguration(); c.websiteDataStore = .nonPersistent(); c.mediaTypesRequiringUserActionForPlayback = []
    c.userContentController.add(self, name: "log")
    if args.count > 4, let s = try? String(contentsOfFile: args[4], encoding: .utf8) {
      let q = String(data: try! JSONSerialization.data(withJSONObject: [s]), encoding: .utf8)!
      c.userContentController.addUserScript(WKUserScript(source: "try{localStorage.setItem('eh-paper-save-1', \(q)[0])}catch(e){}", injectionTime: .atDocumentStart, forMainFrameOnly: true))
    }
    c.userContentController.addUserScript(WKUserScript(source: try! String(contentsOfFile: args[3], encoding: .utf8), injectionTime: .atDocumentStart, forMainFrameOnly: true))
    w = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 750, height: 313), styleMask: [.borderless], backing: .buffered, defer: false)
    v = WKWebView(frame: w.contentView!.bounds, configuration: c)
    let s = NSSelectorFromString("_setWindowOcclusionDetectionEnabled:")
    if v.responds(to: s) { typealias F = @convention(c) (AnyObject, Selector, Bool) -> Void; unsafeBitCast(v.method(for: s), to: F.self)(v, s, false) }
    // (no sound)
    let m = NSSelectorFromString("_setPageMuted:")
    if v.responds(to: m) { typealias F = @convention(c) (AnyObject, Selector, UInt) -> Void; unsafeBitCast(v.method(for: m), to: F.self)(v, m, 1) }
    w.contentView!.addSubview(v); w.setFrameOrigin(NSPoint(x: -740, y: 0)); w.orderBack(nil)
    print("scale", w.backingScaleFactor); fflush(stdout)
    v.load(URLRequest(url: URL(string: args[1])!))
    Timer.scheduledTimer(withTimeInterval: Double(args[2])!, repeats: false) { _ in print("time is up"); exit(0) }
  }
  func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage) {
    let t = "\(m.body)"
    let page = used(pid("_webProcessIdentifier")), gpu = used(pid("_gpuProcessIdentifier")), e = energy(), now = Date()
    if t.hasPrefix("MARK ") { mark = (String(t.dropFirst(5)), now, e, page, gpu); return }
    if t.hasPrefix("END"), let a = mark {
      let s = now.timeIntervalSince(a.1), mw = milliwatts(a.2, e, s)
      let g = mw["GPU Energy"] ?? -1
      print(String(format: "%@  graphics chip %5.0f mW   processor %5.0f mW (page %.0f, %.0f%% of a core; graphics process %.0f, %.0f%%)  %@", a.0.padding(toLength: 14, withPad: " ", startingAt: 0), g, (page.1 - a.3.1 + gpu.1 - a.4.1) / s, (page.1 - a.3.1) / s, (page.0 - a.3.0) / s / 10, (gpu.1 - a.4.1) / s, (gpu.0 - a.4.0) / s / 10, String(t.dropFirst(3))))
      if args.contains("--channels") { for (k, x) in mw.sorted(by: { $0.value > $1.value }).prefix(14) { print("      \(k) \(Int(x))") } }
      mark = nil; fflush(stdout); return
    }
    print(t); fflush(stdout); if t == "DONE" { exit(0) }
  }
}
// (or macOS lets it nap: ten pictures a second after a while)
let busy = ProcessInfo.processInfo.beginActivity(options: [.userInitiated, .latencyCritical, .idleDisplaySleepDisabled], reason: "measuring")
let app = NSApplication.shared; app.setActivationPolicy(.accessory); let d = D(); app.delegate = d; app.run()
