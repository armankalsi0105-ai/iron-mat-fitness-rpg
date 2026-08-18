import SwiftUI

struct GlowProgressRing: View {
    var progress: Double
    var size: CGFloat = 72
    var lineWidth: CGFloat = 8
    var color: Color = IronPathTheme.accent
    var track: Color = IronPathTheme.ringTrack

    var body: some View {
        ZStack {
            Circle()
                .stroke(track, lineWidth: lineWidth)
            Circle()
                .trim(from: 0, to: min(1, max(0, progress)))
                .stroke(
                    AngularGradient(
                        colors: [color, color.opacity(0.45), color],
                        center: .center
                    ),
                    style: StrokeStyle(lineWidth: lineWidth, lineCap: .round)
                )
                .rotationEffect(.degrees(-90))
                .shadow(color: color.opacity(0.55), radius: 8)
                .animation(IronPathTheme.springSoft, value: progress)
        }
        .frame(width: size, height: size)
    }
}

struct ParticleBurst: View {
    var token: Int

    var body: some View {
        TimelineView(.animation(minimumInterval: 1 / 30, paused: false)) { timeline in
            Canvas { context, size in
                guard token > 0 else { return }
                let t = timeline.date.timeIntervalSinceReferenceDate
                for i in 0..<14 {
                    var copy = context
                    let angle = Double(i) / 14 * .pi * 2 + Double(token)
                    let dist = 18 + (t.truncatingRemainder(dividingBy: 0.9)) * 48
                    let x = size.width / 2 + cos(angle) * dist
                    let y = size.height / 2 + sin(angle) * dist
                    copy.opacity = max(0, 1 - dist / 70)
                    let rect = CGRect(x: x - 2.5, y: y - 2.5, width: 5, height: 5)
                    copy.fill(
                        Circle().path(in: rect),
                        with: .color(i.isMultiple(of: 2) ? IronPathTheme.accent : IronPathTheme.ember)
                    )
                }
            }
        }
        .allowsHitTesting(false)
    }
}

struct SetCapsuleButton: View {
    var index: Int
    var done: Bool
    var action: () -> Void

    var body: some View {
        Button(action: action) {
            ZStack {
                RoundedRectangle(cornerRadius: 18, style: .continuous)
                    .fill(done ? IronPathTheme.accent : Color.white.opacity(0.06))
                    .overlay(
                        RoundedRectangle(cornerRadius: 18, style: .continuous)
                            .strokeBorder(done ? IronPathTheme.accent : Color.white.opacity(0.14), lineWidth: 1.5)
                    )
                if done {
                    Image(systemName: "checkmark")
                        .font(.title3.weight(.bold))
                        .foregroundStyle(.black)
                        .transition(.scale.combined(with: .opacity))
                } else {
                    Text("S\(index + 1)")
                        .font(.body.weight(.bold))
                        .monospacedDigit()
                        .foregroundStyle(.primary)
                }
            }
            .frame(minWidth: 56, minHeight: 56)
        }
        .buttonStyle(.plain)
        .contentShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
        .animation(IronPathTheme.springBouncy, value: done)
    }
}

struct ThumbStepper: View {
    var title: String
    var valueText: String
    var minus: () -> Void
    var plus: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(title)
                .ironCaption()
            HStack(spacing: 10) {
                stepperButton(system: "minus", action: minus)
                Text(valueText)
                    .font(.title2.weight(.bold))
                    .monospacedDigit()
                    .frame(minWidth: 72)
                stepperButton(system: "plus", action: plus)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private func stepperButton(system: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Image(systemName: system)
                .font(.body.weight(.bold))
                .frame(width: 48, height: 48)
                .background(.thinMaterial, in: Circle())
        }
        .buttonStyle(.plain)
    }
}
