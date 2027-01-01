import Cocoa
import WebKit
// web <url> <seconds> <probe.js> [save.json]
let args = CommandLine.arguments
func footprint(_ pid: pid_t) -> Int {
  var r = rusage_info_v4()
  let ok = withUnsafeMutablePointer(to: &r) { p in p.withMemoryRebound(to: rusage_info_t?.self, capacity: 1) { proc_pid_rusage(pid, RUSAGE_INFO_V4, $0) } }
  return ok == 0 ? Int(r.ri_phys_footprint / 1048576) : -1
}
class D: NSObject, NSApplicationDelegate, WKScriptMessageHandler, WKNavigationDelegate {
  var w: NSWindow!, v: WKWebView!, peakW = 0, peakG = 0, told = false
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
    v = WKWebView(frame: w.contentView!.bounds, configuration: c); v.navigationDelegate = self
    let s = NSSelectorFromString("_setWindowOcclusionDetectionEnabled:")
    if v.responds(to: s) { typealias F = @convention(c) (AnyObject, Selector, Bool) -> Void; unsafeBitCast(v.method(for: s), to: F.self)(v, s, false) } else { print("no occlusion switch") }
    // (no sound out of the Mac; the music is unpacked and played all the same)
    let m = NSSelectorFromString("_setPageMuted:")
    if v.responds(to: m) { typealias M = @convention(c) (AnyObject, Selector, UInt) -> Void; unsafeBitCast(v.method(for: m), to: M.self)(v, m, 1) }
    w.contentView!.addSubview(v); w.setFrameOrigin(NSPoint(x: -740, y: 0)); w.orderBack(nil)
    print("scale", w.backingScaleFactor)
    v.load(URLRequest(url: URL(string: args[1])!))
    Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { _ in
      let a = footprint(self.pid("_webProcessIdentifier")), b = footprint(self.pid("_gpuProcessIdentifier")); self.peakW = max(self.peakW, a); self.peakG = max(self.peakG, b)
      if self.peakG > 0 && !self.told { self.told = true; print("PID", self.pid("_webProcessIdentifier")) }
      print("    footprint page \(a) MB, gpu \(b) MB"); fflush(stdout) }
    Timer.scheduledTimer(withTimeInterval: Double(args[2])!, repeats: false) { _ in
      print("PEAK page \(self.peakW) MB, gpu \(self.peakG) MB, together \(self.peakW + self.peakG)"); fflush(stdout); exit(0) }
  }
  func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage) { print(m.body); fflush(stdout) }
  func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { print("PAGE PROCESS DIED"); fflush(stdout) }
}
let app = NSApplication.shared; app.setActivationPolicy(.accessory); let d = D(); app.delegate = d; app.run()
