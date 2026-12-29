// macOS 13+. Run from the repository root:
// swiftc -D DEBUG .agents/skills/skelecho/assets/SkelEcho.swift tools/test-swiftui.swift -o /tmp/test-skelecho && /tmp/test-skelecho
import SwiftUI
import AppKit

@main
struct TestSkelEcho {
    @MainActor
    static func main() {
        #if DEBUG
        _ = SkelEchoPreview {
            Text("Fixture")
        } skeleton: { animate in
            SkelEchoLoading(shimmer: animate) {
                Circle().frame(width: 40, height: 40)
            }
        }
        #endif

        for width in [160, 320] {
            for scheme in [ColorScheme.light, .dark] {
                for direction in [LayoutDirection.leftToRight, .rightToLeft] {
                    let still = render(width, scheme, direction)
                    let motion = render(width, scheme, direction, motion: true)
                    precondition(motion == still, "Shimmer changed the alpha mask")
                    for (line, fraction) in [0.6, 0.4].enumerated() {
                        let y = still.count * (2 * line + 1) / 4
                        let row = still[y]
                        let start = row.firstIndex(where: { $0 > 0 })!
                        let end = row.lastIndex(where: { $0 > 0 })!
                        precondition(abs(Double(end - start + 1) - fraction * Double(width)) <= 1)
                        precondition(direction == .leftToRight ? start == 0 : end == width - 1)
                        let alpha = Double(row[(start + end) / 2]) / 255
                        precondition(abs(alpha - (scheme == .dark ? 0.15 : 0.11)) < 0.01)
                    }
                    precondition(still.first!.max() == 0 && still.last!.max() == 0)
                }
            }
        }
        print("SwiftUI skeleton rendering passed")
    }

    @MainActor
    static func render(_ width: Int, _ scheme: ColorScheme, _ direction: LayoutDirection, motion: Bool = false) -> [[UInt8]] {
        let view = SkelEchoLoading(shimmer: motion) {
            VStack(spacing: 0) {
                SkelEchoLine(fraction: 0.6)
                SkelEchoLine(fraction: 0.4)
            }
        }
        .frame(width: CGFloat(width))
        .environment(\.colorScheme, scheme)
        .environment(\.layoutDirection, direction)
        let image = ImageRenderer(content: view).cgImage!
        precondition(image.width == width)
        let bitmap = NSBitmapImageRep(cgImage: image)
        return (0..<image.height).map { y in
            (0..<width).map { x in
                UInt8((bitmap.colorAt(x: x, y: y)!.alphaComponent * 255).rounded())
            }
        }
    }
}
