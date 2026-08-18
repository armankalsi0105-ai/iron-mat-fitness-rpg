import SwiftUI

struct TodayHomeView: View {
    @Environment(WorkoutSessionViewModel.self) private var session
    var onStart: () -> Void

    var body: some View {
        ZStack {
            MeshBackground()
            ScrollView(showsIndicators: false) {
                VStack(alignment: .leading, spacing: 18) {
                    VStack(alignment: .leading, spacing: 6) {
                        Text("White Belt")
                            .ironCaption()
                            .foregroundStyle(IronPathTheme.ember)
                        Text("Train like a champion")
                            .font(.largeTitle.weight(.bold))
                        Text("Wrestling · In Season")
                            .foregroundStyle(.secondary)
                    }
                    .padding(.top, 8)

                    HStack(spacing: 12) {
                        metricChip(title: "Streak", value: "1", unit: "day")
                        metricChip(title: "XP", value: "65", unit: "/100")
                    }

                    GlassCard(material: .thinMaterial) {
                        VStack(alignment: .leading, spacing: 10) {
                            HStack {
                                Text("Today's Session")
                                    .ironCaption()
                                Spacer()
                                Text(session.day.tag)
                                    .font(.caption.weight(.bold))
                                    .foregroundStyle(IronPathTheme.cyan)
                            }
                            Text(session.day.title)
                                .font(.title.weight(.bold))
                            Text("\(session.day.exercises.count) exercises · \(session.day.totalSets) sets")
                                .foregroundStyle(.secondary)
                        }
                    }

                    Button(action: onStart) {
                        Label("Quick Start Workout", systemImage: "play.fill")
                    }
                    .buttonStyle(PrimaryCapsuleStyle())

                    GlassCard {
                        HStack {
                            ring(session.progress, "Session", IronPathTheme.ember)
                            ring(0.72, "Recovery", IronPathTheme.accent)
                            ring(0.46, "Wrestling", Color.pink)
                        }
                    }
                }
                .padding(16)
            }
        }
        .navigationBarTitleDisplayMode(.inline)
    }

    private func metricChip(title: String, value: String, unit: String) -> some View {
        GlassCard(padding: 14) {
            VStack(alignment: .leading, spacing: 4) {
                Text(title)
                    .ironCaption()
                HStack(alignment: .firstTextBaseline, spacing: 4) {
                    Text(value)
                        .font(.title.weight(.bold))
                        .monospacedDigit()
                    Text(unit)
                        .foregroundStyle(.secondary)
                }
            }
        }
    }

    private func ring(_ value: Double, _ label: String, _ color: Color) -> some View {
        VStack(spacing: 8) {
            ZStack {
                GlowProgressRing(progress: value, size: 68, color: color)
                Text("\(Int(value * 100))")
                    .font(.headline.weight(.bold))
                    .monospacedDigit()
            }
            Text(label)
                .font(.caption.weight(.semibold))
                .foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity)
    }
}

struct ProgressDashboardView: View {
    @Environment(WorkoutSessionViewModel.self) private var session

    var body: some View {
        ZStack {
            MeshBackground()
            ScrollView(showsIndicators: false) {
                VStack(spacing: 16) {
                    GlassCard {
                        HStack {
                            metric("Volume", "\(Int(session.sessionVolume))", "lb")
                            metric("Calories", "\(session.estimatedCalories)", "kcal")
                            metric("HR", "\(session.heartRate)", "bpm")
                        }
                    }

                    GlassCard {
                        VStack(alignment: .leading, spacing: 10) {
                            Text("Session volume")
                                .ironCaption()
                            VolumeSparkline(points: session.volumeHistory)
                            Text("Live sparkline of completed set volume")
                                .font(.footnote)
                                .foregroundStyle(.secondary)
                        }
                    }

                    GlassCard {
                        VStack(alignment: .leading, spacing: 12) {
                            Text("Set completion")
                                .ironCaption()
                            ForEach(session.day.exercises) { exercise in
                                let done = session.completedSets(for: exercise)
                                HStack {
                                    Text(exercise.name)
                                        .font(.subheadline.weight(.semibold))
                                    Spacer()
                                    Text("\(done)/\(exercise.sets)")
                                        .monospacedDigit()
                                        .foregroundStyle(.secondary)
                                }
                                GeometryReader { geo in
                                    Capsule()
                                        .fill(Color.white.opacity(0.08))
                                        .overlay(alignment: .leading) {
                                            Capsule()
                                                .fill(IronPathTheme.categoryColor(exercise.category))
                                                .frame(
                                                    width: geo.size.width * CGFloat(done) / CGFloat(max(exercise.sets, 1))
                                                )
                                        }
                                }
                                .frame(height: 8)
                            }
                        }
                    }
                }
                .padding(16)
            }
        }
        .navigationTitle("Metrics")
    }

    private func metric(_ title: String, _ value: String, _ unit: String) -> some View {
        VStack(spacing: 4) {
            Text(title)
                .ironCaption()
            Text(value)
                .font(.title2.weight(.bold))
                .monospacedDigit()
            Text(unit)
                .font(.caption)
                .foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity)
    }
}

struct RootTabView: View {
    @Environment(WorkoutSessionViewModel.self) private var session
    @State private var tab: Tab = .home

    enum Tab { case home, workout, metrics }

    var body: some View {
        TabView(selection: $tab) {
            NavigationStack {
                TodayHomeView { tab = .workout }
                    .navigationTitle("IronPath")
            }
            .tabItem { Label("Home", systemImage: "sparkles") }
            .tag(Tab.home)

            NavigationStack {
                ActiveWorkoutView()
            }
            .tabItem { Label("Workout", systemImage: "dumbbell.fill") }
            .tag(Tab.workout)

            NavigationStack {
                ProgressDashboardView()
            }
            .tabItem { Label("Metrics", systemImage: "chart.xyaxis.line") }
            .tag(Tab.metrics)
        }
        .tint(IronPathTheme.ember)
    }
}

#Preview("Home") {
    TodayHomeView(onStart: {})
        .environment(WorkoutSessionViewModel())
        .preferredColorScheme(.dark)
}

#Preview("Metrics") {
    ProgressDashboardView()
        .environment(WorkoutSessionViewModel())
        .preferredColorScheme(.dark)
}

#Preview("Tabs") {
    RootTabView()
        .environment(WorkoutSessionViewModel())
        .preferredColorScheme(.dark)
}
