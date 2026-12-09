// Renders scripts/og/og.html to public/og.png (1200 × 630) with WebKit, so the
// image uses the real San Francisco system font. macOS only. Run: pnpm og
import AppKit
import WebKit

let width = 1200
let height = 630

let root = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let page = root.appendingPathComponent("scripts/og/og.html")
let output = root.appendingPathComponent("public/og.png")

final class Renderer: NSObject, WKNavigationDelegate {
  let webView = WKWebView(frame: NSRect(x: 0, y: 0, width: width, height: height))

  func start() {
    webView.navigationDelegate = self
    // The page reads images from src/assets, so allow the full repo.
    webView.loadFileURL(page, allowingReadAccessTo: root)
  }

  func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
    // Give WebKit a moment to decode and paint the images.
    DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) { self.snapshot() }
  }

  func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
    fail("Could not load \(page.path): \(error.localizedDescription)")
  }

  func snapshot() {
    let config = WKSnapshotConfiguration()
    config.rect = NSRect(x: 0, y: 0, width: width, height: height)
    webView.takeSnapshot(with: config) { image, error in
      guard let image else { fail("Snapshot failed: \(error?.localizedDescription ?? "unknown")") }

      // Draw into an exact-size bitmap, so a Retina display does not double the pixels.
      let rep = NSBitmapImageRep(
        bitmapDataPlanes: nil, pixelsWide: width, pixelsHigh: height,
        bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
        colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
      rep.size = NSSize(width: width, height: height)
      NSGraphicsContext.saveGraphicsState()
      NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
      NSGraphicsContext.current?.imageInterpolation = .high
      image.draw(in: NSRect(x: 0, y: 0, width: width, height: height))
      NSGraphicsContext.restoreGraphicsState()

      guard let png = rep.representation(using: .png, properties: [:]) else { fail("PNG encoding failed") }
      do {
        try png.write(to: output)
        print("Wrote \(output.path)")
        exit(0)
      } catch {
        fail("Could not write \(output.path): \(error.localizedDescription)")
      }
    }
  }
}

func fail(_ message: String) -> Never {
  FileHandle.standardError.write((message + "\n").data(using: .utf8)!)
  exit(1)
}

let app = NSApplication.shared
app.setActivationPolicy(.prohibited)
let renderer = Renderer()
renderer.start()
app.run()
