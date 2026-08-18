import SwiftUI

struct ActiveWorkoutView: View {
    @Environment(WorkoutSessionViewModel.self) private var session
    @Namespace private var exerciseNS

    var body: some View {
        ZStack {
            MeshBackground()
            ScrollView(showsIndicators: false) {
                VStack(spacing: 16) {
                    header
                    dayPicker
                    currentHero
                    if let next = session.nextExercise {
                        nextUp(next)
                    }
                    exerciseList
                    logBar
                    Color.clear.frame(height: 88)
                }
                .padding(.horizontal, 16)
                .padding(.top, 8)
            }
            RestTimerOverlay()
            ParticleBurst(token: session.burstToken)
                .frame(height: 180)
                .offset(y: 40)
        }
        .navigationTitle(session.day.title)
        .navigationBarTitleDisplayMode(.inline)
        .sheet(isPresented: Bindable(session).showCelebration) {
            CelebrationSheet()
        }
    }

    private var header: some View {
        GlassCard {
            HStack(alignment: .center, spacing: 16) {
                ZStack {
                    GlowProgressRing(progress: session.progress, size: 74, color: IronPathTheme.ember)
                    Text("\(Int(session.progress * 100))")
                        .font(.title3.weight(.bold))
                        .monospacedDigit()
                    Text("%")
                        .font(.caption2)
                        .offset(y: 16)
                        .foregroundStyle(.secondary)
                }
                VStack(alignment: .leading, spacing: 6) {
                    Text(session.day.tag)
                        .ironCaption()
                        .foregroundStyle(IronPathTheme.ember)
                    Text(session.day.title)
                        .font(.title2.weight(.bold))
                    Text("\(session.completedSetCount)/\(session.day.totalSets) sets")
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                        .monospacedDigit()
                }
                Spacer()
            }
        }
    }

    private var dayPicker: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                ForEach(WorkoutCatalog.weekdays, id: \.self) { day in
                    let selected = session.day.weekday == day
                    Button {
                        withAnimation(IronPathTheme.springSnappy) {
                            session.selectDay(day)
                        }
                    } label: {
                        Text(String(day.prefix(3)))
                            .font(.subheadline.weight(.bold))
                            .padding(.horizontal, 14)
                            .padding(.vertical, 10)
                            .background(
                                selected ? IronPathTheme.ember : Color.white.opacity(0.06),
                                in: Capsule()
                            )
                            .foregroundStyle(selected ? .black : .primary)
                    }
                    .buttonStyle(.plain)
                }
            }
        }
    }

    private var currentHero: some View {
        let exercise = session.currentExercise
        let openSet = (0..<exercise.sets).first { !session.log(for: exercise, set: $0).completed } ?? 0
        let log = session.log(for: exercise, set: openSet)

        return GlassCard(material: .thinMaterial) {
            VStack(alignment: .leading, spacing: 16) {
                HStack {
                    Text("Current")
                        .ironCaption()
                    Spacer()
                    Text(exercise.category.title)
                        .font(.caption.weight(.bold))
                        .padding(.horizontal, 10)
                        .padding(.vertical, 5)
                        .background(IronPathTheme.categoryColor(exercise.category).opacity(0.2), in: Capsule())
                        .foregroundStyle(IronPathTheme.categoryColor(exercise.category))
                }
                Text(exercise.name)
                    .font(.largeTitle.weight(.bold))
                Text(exercise.spec)
                    .font(.title3)
                    .foregroundStyle(.secondary)
                    .monospacedDigit()

                HStack(alignment: .bottom, spacing: 16) {
                    ThumbStepper(
                        title: "Weight",
                        valueText: log.weight == 0 ? "BW" : "\(Int(log.weight))",
                        minus: { session.nudgeWeight(exercise: exercise, set: openSet, delta: -5) },
                        plus: { session.nudgeWeight(exercise: exercise, set: openSet, delta: 5) }
                    )
                    ThumbStepper(
                        title: "Reps",
                        valueText: "\(log.reps)",
                        minus: { session.nudgeReps(exercise: exercise, set: openSet, delta: -1) },
                        plus: { session.nudgeReps(exercise: exercise, set: openSet, delta: 1) }
                    )
                }

                HStack(spacing: 8) {
                    ForEach(0..<exercise.sets, id: \.self) { idx in
                        SetCapsuleButton(
                            index: idx,
                            done: session.log(for: exercise, set: idx).completed
                        ) {
                            session.toggleSet(exercise: exercise, set: idx)
                        }
                    }
                }
            }
        }
    }

    private func nextUp(_ exercise: Exercise) -> some View {
        GlassCard(padding: 14) {
            HStack {
                VStack(alignment: .leading, spacing: 4) {
                    Text("Next up")
                        .ironCaption()
                    Text(exercise.name)
                        .font(.headline)
                    Text(exercise.spec)
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                }
                Spacer()
                Image(systemName: "arrow.right.circle.fill")
                    .font(.title2)
                    .foregroundStyle(IronPathTheme.cyan)
            }
        }
        .onTapGesture {
            if let idx = session.day.exercises.firstIndex(of: exercise) {
                withAnimation(IronPathTheme.springSnappy) { session.focusExercise(idx) }
            }
        }
    }

    private var exerciseList: some View {
        VStack(spacing: 12) {
            ForEach(Array(session.day.exercises.enumerated()), id: \.element.id) { index, exercise in
                ExerciseSessionCard(
                    exercise: exercise,
                    namespace: exerciseNS,
                    isCurrent: index == session.currentExerciseIndex
                ) {
                    session.focusExercise(index)
                }
            }
        }
    }

    private var logBar: some View {
        Button(action: session.logCurrentSet) {
            Label("Log Set", systemImage: "checkmark.circle.fill")
        }
        .buttonStyle(PrimaryCapsuleStyle())
        .padding(.top, 4)
    }
}

struct ExerciseSessionCard: View {
    @Environment(WorkoutSessionViewModel.self) private var session
    var exercise: Exercise
    var namespace: Namespace.ID
    var isCurrent: Bool
    var onSelect: () -> Void

    var body: some View {
        let done = session.completedSets(for: exercise)
        let expanded = session.expandedExerciseID == exercise.id

        GlassCard(padding: 14) {
            VStack(alignment: .leading, spacing: 12) {
                Button(action: {
                    onSelect()
                    session.toggleExpand(exercise)
                }) {
                    HStack(spacing: 12) {
                        ZStack {
                            GlowProgressRing(
                                progress: exercise.sets == 0 ? 0 : Double(done) / Double(exercise.sets),
                                size: 46,
                                lineWidth: 5,
                                color: IronPathTheme.categoryColor(exercise.category)
                            )
                            Text("\(done)/\(exercise.sets)")
                                .font(.caption2.weight(.bold))
                                .monospacedDigit()
                        }
                        VStack(alignment: .leading, spacing: 3) {
                            Text(exercise.category.title)
                                .ironCaption()
                            Text(exercise.name)
                                .font(.headline)
                                .matchedGeometryEffect(id: "title-\(exercise.id)", in: namespace)
                            Text(exercise.spec)
                                .font(.subheadline)
                                .foregroundStyle(.secondary)
                        }
                        Spacer()
                        Image(systemName: expanded ? "chevron.up" : "chevron.down")
                            .foregroundStyle(.secondary)
                    }
                }
                .buttonStyle(.plain)

                if expanded {
                    HStack(spacing: 8) {
                        ForEach(0..<exercise.sets, id: \.self) { idx in
                            SetCapsuleButton(
                                index: idx,
                                done: session.log(for: exercise, set: idx).completed
                            ) {
                                session.toggleSet(exercise: exercise, set: idx)
                            }
                        }
                    }
                    .transition(.opacity.combined(with: .move(edge: .top)))
                }
            }
        }
        .overlay(
            RoundedRectangle(cornerRadius: 24, style: .continuous)
                .strokeBorder(isCurrent ? IronPathTheme.ember.opacity(0.7) : .clear, lineWidth: 1.5)
        )
        .animation(IronPathTheme.springSnappy, value: expanded)
    }
}

#Preview("Active Workout") {
    NavigationStack {
        ActiveWorkoutView()
    }
    .environment(WorkoutSessionViewModel())
    .preferredColorScheme(.dark)
}
