import SwiftUI

struct RestTimerOverlay: View {
    @Environment(WorkoutSessionViewModel.self) private var session

    var body: some View {
        if session.isResting {
            VStack {
                Spacer()
                HStack(spacing: 16) {
                    ZStack {
                        GlowProgressRing(
                            progress: session.restTotal == 0
                                ? 0
                                : Double(session.restRemaining) / Double(session.restTotal),
                            size: 64,
                            lineWidth: 7,
                            color: IronPathTheme.ember
                        )
                        Text("\(session.restRemaining)")
                            .font(.headline.weight(.bold))
                            .monospacedDigit()
                    }

                    VStack(alignment: .leading, spacing: 2) {
                        Text("Rest")
                            .ironCaption()
                        Text("Next set incoming")
                            .font(.subheadline.weight(.semibold))
                    }

                    Spacer()

                    Button {
                        session.restartRest()
                    } label: {
                        Image(systemName: "arrow.counterclockwise")
                            .frame(width: 40, height: 40)
                    }
                    .buttonStyle(.plain)

                    Button {
                        session.dismissRest()
                    } label: {
                        Image(systemName: "xmark")
                            .frame(width: 40, height: 40)
                    }
                    .buttonStyle(.plain)
                }
                .padding(.horizontal, 18)
                .padding(.vertical, 14)
                .background(.ultraThinMaterial, in: Capsule())
                .overlay(Capsule().strokeBorder(Color.white.opacity(0.16)))
                .shadow(color: IronPathTheme.ember.opacity(0.28), radius: 20, y: 8)
                .padding(.horizontal, 20)
                .padding(.bottom, 28)
            }
            .transition(.move(edge: .bottom).combined(with: .opacity))
            .animation(IronPathTheme.springBouncy, value: session.isResting)
        }
    }
}

struct CelebrationSheet: View {
    @Environment(WorkoutSessionViewModel.self) private var session

    var body: some View {
        VStack(spacing: 18) {
            ZStack {
                Circle()
                    .fill(
                        LinearGradient(
                            colors: [IronPathTheme.ember, IronPathTheme.accent],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        )
                    )
                    .frame(width: 76, height: 76)
                    .shadow(color: IronPathTheme.ember.opacity(0.5), radius: 16)
                Image(systemName: "trophy.fill")
                    .font(.title)
                    .foregroundStyle(.black)
            }
            Text("Workout Complete")
                .ironCaption()
                .foregroundStyle(IronPathTheme.ember)
            Text("Session Crushed")
                .font(.largeTitle.weight(.bold))
            Text("You logged \(session.completedSetCount) sets on \(session.day.title). Recovery starts now.")
                .font(.body)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)

            Button("Keep Grinding") {
                session.showCelebration = false
            }
            .buttonStyle(PrimaryCapsuleStyle())
        }
        .padding(28)
        .presentationDetents([.medium])
        .presentationBackground(.ultraThinMaterial)
    }
}

struct PrimaryCapsuleStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.headline.weight(.bold))
            .foregroundStyle(.black)
            .frame(maxWidth: .infinity)
            .padding(.vertical, 16)
            .background(
                LinearGradient(
                    colors: [IronPathTheme.accent, IronPathTheme.ember],
                    startPoint: .leading,
                    endPoint: .trailing
                ),
                in: Capsule()
            )
            .scaleEffect(configuration.isPressed ? 0.97 : 1)
            .animation(IronPathTheme.springSnappy, value: configuration.isPressed)
    }
}

struct VolumeSparkline: View {
    var points: [VolumePoint]

    var body: some View {
        GeometryReader { geo in
            let maxVal = max(points.map(\.volume).max() ?? 1, 1)
            let w = geo.size.width
            let h = geo.size.height
            Path { path in
                for (i, point) in points.enumerated() {
                    let x = w * CGFloat(i) / CGFloat(max(points.count - 1, 1))
                    let y = h - (CGFloat(point.volume / maxVal) * h)
                    if i == 0 { path.move(to: CGPoint(x: x, y: y)) }
                    else { path.addLine(to: CGPoint(x: x, y: y)) }
                }
            }
            .stroke(IronPathTheme.accent, style: StrokeStyle(lineWidth: 2.5, lineCap: .round, lineJoin: .round))
        }
        .frame(height: 42)
    }
}
