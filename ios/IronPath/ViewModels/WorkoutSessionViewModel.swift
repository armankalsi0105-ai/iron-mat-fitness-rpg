import Foundation
import Observation
import SwiftUI

@MainActor
@Observable
final class WorkoutSessionViewModel {
    var day: WorkoutDay
    var currentExerciseIndex: Int = 0
    var expandedExerciseID: String?
    var logs: [String: SetLog] = [:]
    var restRemaining: Int = 0
    var restTotal: Int = 90
    var isResting = false
    var showCelebration = false
    var burstToken = 0
    var volumeHistory: [VolumePoint] = [VolumePoint(index: 0, volume: 0)]
    var estimatedCalories: Int = 0
    var heartRate: Int = 118

    private var restTask: Task<Void, Never>?

    init(day: WorkoutDay = WorkoutCatalog.today()) {
        self.day = day
        seedLogs(for: day)
        expandedExerciseID = day.exercises.first?.id
    }

    var currentExercise: Exercise {
        day.exercises[min(currentExerciseIndex, max(0, day.exercises.count - 1))]
    }

    var nextExercise: Exercise? {
        let next = currentExerciseIndex + 1
        guard next < day.exercises.count else { return nil }
        return day.exercises[next]
    }

    var completedSetCount: Int {
        logs.values.filter(\.completed).count
    }

    var progress: Double {
        guard day.totalSets > 0 else { return 0 }
        return Double(completedSetCount) / Double(day.totalSets)
    }

    var sessionVolume: Double {
        logs.values
            .filter(\.completed)
            .reduce(0) { $0 + ($1.weight * Double($1.reps)) }
    }

    func selectDay(_ weekday: String) {
        guard !isResting else { return }
        day = WorkoutCatalog.workout(for: weekday)
        currentExerciseIndex = 0
        seedLogs(for: day)
        expandedExerciseID = day.exercises.first?.id
        showCelebration = false
        volumeHistory = [VolumePoint(index: 0, volume: 0)]
        estimatedCalories = 0
        Haptics.selection()
    }

    func focusExercise(_ index: Int) {
        currentExerciseIndex = index
        expandedExerciseID = day.exercises[index].id
        Haptics.light()
    }

    func toggleExpand(_ exercise: Exercise) {
        withAnimation(IronPathTheme.springSnappy) {
            expandedExerciseID = expandedExerciseID == exercise.id ? nil : exercise.id
        }
        Haptics.light()
    }

    func log(for exercise: Exercise, set: Int) -> SetLog {
        logs[key(exercise, set)] ?? SetLog(
            exerciseName: exercise.name,
            setIndex: set,
            completed: false,
            weight: exercise.defaultWeight,
            reps: exercise.defaultReps
        )
    }

    func completedSets(for exercise: Exercise) -> Int {
        (0..<exercise.sets).filter { log(for: exercise, set: $0).completed }.count
    }

    func toggleSet(exercise: Exercise, set: Int) {
        let id = key(exercise, set)
        var entry = log(for: exercise, set: set)
        entry.completed.toggle()
        logs[id] = entry

        if entry.completed {
            Haptics.success()
            burstToken += 1
            startRest(seconds: exercise.timer ?? 90)
            bumpMetrics(using: entry)
            advanceIfComplete(exercise)
            if completedSetCount >= day.totalSets {
                showCelebration = true
            }
        } else {
            Haptics.warning()
        }
    }

    func nudgeWeight(exercise: Exercise, set: Int, delta: Double) {
        var entry = log(for: exercise, set: set)
        entry.weight = max(0, entry.weight + delta)
        logs[key(exercise, set)] = entry
        Haptics.selection()
    }

    func nudgeReps(exercise: Exercise, set: Int, delta: Int) {
        var entry = log(for: exercise, set: set)
        entry.reps = max(1, entry.reps + delta)
        logs[key(exercise, set)] = entry
        Haptics.selection()
    }

    func logCurrentSet() {
        let exercise = currentExercise
        if let nextOpen = (0..<exercise.sets).first(where: { !log(for: exercise, set: $0).completed }) {
            toggleSet(exercise: exercise, set: nextOpen)
        } else {
            Haptics.warning()
        }
    }

    func dismissRest() {
        restTask?.cancel()
        isResting = false
        restRemaining = 0
    }

    func restartRest() {
        startRest(seconds: restTotal)
    }

    private func startRest(seconds: Int) {
        restTask?.cancel()
        restTotal = max(15, seconds)
        restRemaining = restTotal
        isResting = true
        Haptics.medium()

        restTask = Task { @MainActor [weak self] in
            while let self, !Task.isCancelled, self.isResting, self.restRemaining > 0 {
                try? await Task.sleep(for: .seconds(1))
                guard !Task.isCancelled else { return }
                self.restRemaining -= 1
            }
            guard let self, !Task.isCancelled else { return }
            if self.isResting {
                self.isResting = false
                Haptics.rigid()
            }
        }
    }

    private func seedLogs(for day: WorkoutDay) {
        var next: [String: SetLog] = [:]
        for exercise in day.exercises {
            for set in 0..<exercise.sets {
                next[key(exercise, set)] = SetLog(
                    exerciseName: exercise.name,
                    setIndex: set,
                    completed: false,
                    weight: exercise.defaultWeight,
                    reps: exercise.defaultReps
                )
            }
        }
        logs = next
    }

    private func key(_ exercise: Exercise, _ set: Int) -> String {
        "\(exercise.name)-\(set)"
    }

    private func bumpMetrics(using entry: SetLog) {
        let volume = sessionVolume
        volumeHistory.append(VolumePoint(index: volumeHistory.count, volume: volume))
        estimatedCalories = min(680, estimatedCalories + 8 + Int(entry.weight / 20))
        heartRate = min(172, 118 + completedSetCount * 2)
    }

    private func advanceIfComplete(_ exercise: Exercise) {
        guard completedSets(for: exercise) >= exercise.sets else { return }
        let next = currentExerciseIndex + 1
        if next < day.exercises.count {
            withAnimation(IronPathTheme.springSoft) {
                currentExerciseIndex = next
                expandedExerciseID = day.exercises[next].id
            }
        }
    }
}
