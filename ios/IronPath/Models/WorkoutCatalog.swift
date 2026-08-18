import Foundation

enum WorkoutCatalog {
    static let weekdays = [
        "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
    ]

    static let workouts: [WorkoutDay] = [
        day("Sunday", "PULL", "Back & Grip Warfare", [
            ex("Lat Pulldown", "3 × 8–12", .pull, 3, reps: 10, weight: 80),
            ex("Barbell Row", "3 × 8", .pull, 3, reps: 8, weight: 95),
            ex("One-Arm Dumbbell Row", "3 × 10 (each arm)", .pull, 3, reps: 10, weight: 45),
            ex("Seated Cable Row", "3 × 10–12", .pull, 3, reps: 10, weight: 90),
            ex("Hammer Curls", "3 × 10", .pull, 3, reps: 10, weight: 30),
            ex("Dumbbell Curls", "3 × 10", .pull, 3, reps: 10, weight: 25),
            ex("Farmer Carries", "3 × 30s", .grip, 3, reps: 30, weight: 70, timer: 30),
            ex("Dead Hangs", "2 × Max Time", .grip, 2, reps: 20, weight: 0, stopwatch: true),
        ]),
        day("Monday", "PUSH", "Chest & Shoulder Siege", [
            ex("Barbell Bench Press", "3 × 8", .push, 3, reps: 8, weight: 135),
            ex("Incline Dumbbell Press", "3 × 10", .push, 3, reps: 10, weight: 50),
            ex("Dumbbell Shoulder Press", "3 × 8", .push, 3, reps: 8, weight: 40),
            ex("Lateral Raises", "3 × 15", .push, 3, reps: 15, weight: 15),
            ex("Push-Ups", "2 × Near Failure", .push, 2, reps: 15, weight: 0),
            ex("Cable Tricep Pushdowns", "3 × 12", .push, 3, reps: 12, weight: 40),
            ex("Close-Grip Bench Press", "3 × 8", .push, 3, reps: 8, weight: 95),
            ex("Plank Shoulder Taps", "2 × 20", .push, 2, reps: 20, weight: 0),
        ]),
        day("Tuesday", "LEGS", "Lower Body Engine", [
            ex("Barbell Squat", "4 × 5–8", .legs, 4, reps: 6, weight: 185),
            ex("Romanian Deadlift", "3 × 8", .legs, 3, reps: 8, weight: 155),
            ex("Walking Lunges", "3 × 10 (each leg)", .legs, 3, reps: 10, weight: 30),
            ex("Goblet Squats", "3 × 12", .legs, 3, reps: 12, weight: 50),
            ex("Calf Raises", "4 × 15", .legs, 4, reps: 15, weight: 45),
            ex("Hanging Knee Raises", "3 × 10", .legs, 3, reps: 10, weight: 0),
            ex("Plank", "3 × 45s", .cardio, 3, reps: 45, weight: 0, timer: 45),
            ex("Russian Twists", "3 × 20", .cardio, 3, reps: 20, weight: 15),
        ]),
        day("Wednesday", "ATHLETIC", "Combat Conditioning", [
            ex("Burpees", "3 × 10", .cardio, 3, reps: 10, weight: 0),
            ex("Mountain Climbers", "3 × 30s", .cardio, 3, reps: 30, weight: 0, timer: 30),
            ex("Jump Squats", "3 × 10", .legs, 3, reps: 10, weight: 0),
            ex("Bear Crawls", "3 Rounds", .cardio, 3, reps: 3, weight: 0),
            ex("Farmer Carries", "3 × 30s", .grip, 3, reps: 30, weight: 70, timer: 30),
            ex("Dead Hangs", "2 × Max Time", .grip, 2, reps: 20, weight: 0, stopwatch: true),
            ex("Push-Ups", "2 × Near Failure", .push, 2, reps: 15, weight: 0),
            ex("Plank", "3 × 45s", .cardio, 3, reps: 45, weight: 0, timer: 45),
        ]),
        day("Thursday", "PULL", "Chain Strength", [
            ex("Lat Pulldown", "3 × 8–12", .pull, 3, reps: 10, weight: 80),
            ex("Barbell Row", "3 × 8", .pull, 3, reps: 8, weight: 95),
            ex("One-Arm Dumbbell Row", "3 × 10 (each arm)", .pull, 3, reps: 10, weight: 45),
            ex("Seated Cable Row", "3 × 10–12", .pull, 3, reps: 10, weight: 90),
            ex("Hammer Curls", "3 × 10", .pull, 3, reps: 10, weight: 30),
            ex("Dumbbell Curls", "3 × 10", .pull, 3, reps: 10, weight: 25),
            ex("Farmer Carries", "3 × 30s", .grip, 3, reps: 30, weight: 70, timer: 30),
            ex("Dead Hangs", "2 × Max Time", .grip, 2, reps: 20, weight: 0, stopwatch: true),
        ]),
        day("Friday", "PUSH", "Explosive Output", [
            ex("Barbell Bench Press", "3 × 8", .push, 3, reps: 8, weight: 135),
            ex("Incline Dumbbell Press", "3 × 10", .push, 3, reps: 10, weight: 50),
            ex("Dumbbell Shoulder Press", "3 × 8", .push, 3, reps: 8, weight: 40),
            ex("Lateral Raises", "3 × 15", .push, 3, reps: 15, weight: 15),
            ex("Push-Ups", "2 × Near Failure", .push, 2, reps: 15, weight: 0),
            ex("Cable Tricep Pushdowns", "3 × 12", .push, 3, reps: 12, weight: 40),
            ex("Close-Grip Bench Press", "3 × 8", .push, 3, reps: 8, weight: 95),
            ex("Plank Shoulder Taps", "2 × 20", .push, 2, reps: 20, weight: 0),
        ]),
        day("Saturday", "REST", "Active Recovery", [
            ex("20-30 Minute Walk", "20–30 Mins", .cardio, 1, reps: 1, weight: 0),
            ex("Stretching & Mobility", "15 Mins", .legs, 1, reps: 1, weight: 0),
            ex("Foam Rolling", "Light", .pull, 1, reps: 1, weight: 0),
        ]),
    ]

    static func workout(for weekday: String) -> WorkoutDay {
        workouts.first { $0.weekday == weekday } ?? workouts[0]
    }

    static func today() -> WorkoutDay {
        let name = weekdays[Calendar.current.component(.weekday, from: Date()) - 1]
        return workout(for: name)
    }

    private static func day(
        _ weekday: String,
        _ tag: String,
        _ title: String,
        _ exercises: [Exercise]
    ) -> WorkoutDay {
        WorkoutDay(weekday: weekday, tag: tag, title: title, exercises: exercises)
    }

    private static func ex(
        _ name: String,
        _ spec: String,
        _ category: ExerciseCategory,
        _ sets: Int,
        reps: Int,
        weight: Double,
        timer: Int? = nil,
        stopwatch: Bool = false
    ) -> Exercise {
        Exercise(
            name: name,
            spec: spec,
            category: category,
            sets: sets,
            timer: timer,
            stopwatch: stopwatch,
            defaultReps: reps,
            defaultWeight: weight
        )
    }
}
