import Foundation

enum ExerciseCategory: String, Codable, CaseIterable, Identifiable {
    case pull, push, legs, grip, cardio

    var id: String { rawValue }

    var title: String { rawValue.uppercased() }
}

struct Exercise: Identifiable, Hashable, Codable {
    var id: String { name }
    var name: String
    var spec: String
    var category: ExerciseCategory
    var sets: Int
    var timer: Int?
    var stopwatch: Bool
    var defaultReps: Int
    var defaultWeight: Double
}

struct WorkoutDay: Identifiable, Hashable, Codable {
    var id: String { weekday }
    var weekday: String
    var tag: String
    var title: String
    var exercises: [Exercise]

    var totalSets: Int { exercises.reduce(0) { $0 + $1.sets } }
    var isRest: Bool { tag == "REST" }
}

struct SetLog: Identifiable, Hashable {
    var id: String { "\(exerciseName)-\(setIndex)" }
    var exerciseName: String
    var setIndex: Int
    var completed: Bool
    var weight: Double
    var reps: Int
}

struct VolumePoint: Identifiable {
    var id: Int { index }
    var index: Int
    var volume: Double
}
