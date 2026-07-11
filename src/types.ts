export type Sport =
  | 'Wrestling'
  | 'Football'
  | 'Basketball'
  | 'Track'
  | 'Baseball'
  | 'Soccer'
  | 'General Strength';

export type Season = 'offseason' | 'preseason' | 'in-season' | 'post';

export type Equipment = 'Full Gym' | 'Dumbbells Only' | 'Bodyweight';

export type EquipmentItem =
  | 'dumbbells'
  | 'bench'
  | 'rack'
  | 'barbell'
  | 'cable'
  | 'lat-pulldown'
  | 'pull-up-bar'
  | 'bodyweight';

export type AppTab = 'home' | 'workout' | 'progress' | 'profile';

export interface Goal {
  id: string;
  label: string;
  target: number;
  current: number;
  unit: string;
  prLift?: PRLift;
}

export interface WorkoutSession {
  date: string;
  day: string;
  exerciseIdx: number;
  setIdx: number;
  savedReps: Record<string, string>;
  startedAt: string;
  restTimer?: {
    remaining: number;
    max: number;
    running: boolean;
  };
}

export interface PRRecord {
  current: number;
  previous: number;
  updatedAt: string;
}

export interface SetLog {
  date: string;
  exercise: string;
  setIdx: number;
  weight: number;
  reps?: number;
  completed: boolean;
}

export interface RecoveryLog {
  date: string;
  sleep: number;
  water: number;
  energy: number;
  soreness: number;
  stress: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  earnedAt: string;
}

export interface ProgressPhotoMeta {
  id: string;
  date: string;
  label?: string;
}

export interface MissedWorkout {
  date: string;
  dayName: string;
  rescheduledTo?: string;
}

export interface AthleteProfile {
  id: string;
  name: string;
  completedSets: Record<string, boolean>;
  savedWeights: Record<string, string>;
  avatarUrl: string;

  streak?: number;
  lastActiveDate?: string;
  personalBests?: Record<string, number>;
  prHistory?: Record<string, PRRecord>;

  age?: number;
  height?: string;
  weight?: number;
  sport?: Sport | string;
  goals?: string;
  structuredGoals?: Goal[];
  equipment?: Equipment;
  equipmentList?: EquipmentItem[];
  season?: Season;
  templateId?: string;
  workoutSession?: WorkoutSession;

  bodyWeightLogs?: { date: string; weight: number }[];
  completedWorkouts?: {
    date: string;
    dayName: string;
    durationMs?: number;
    volumeLoad?: number;
    count?: number;
  }[];
  recoveryLogs?: RecoveryLog[];
  setHistory?: SetLog[];
  achievements?: Achievement[];
  missedWorkouts?: MissedWorkout[];
  progressPhotos?: ProgressPhotoMeta[];
  workoutNotes?: Record<string, string>;
  createdAt?: string;
  /** Per-day exercise swaps: key `${day}-${exIdx}` → replacement exercise */
  exerciseSwaps?: Record<string, Exercise>;
}

export type ExerciseLogUnit = 'reps' | 'sec' | 'min';

export interface Exercise {
  name: string;
  spec: string;
  category: 'pull' | 'push' | 'legs' | 'grip' | 'cardio';
  sets: number;
  timer?: number;
  stopwatch?: boolean;
  bodyweight?: boolean;
  /** How bodyweight / timed exercises are logged. Defaults to reps. */
  logUnit?: ExerciseLogUnit;
}

export interface WorkoutDay {
  tag: string;
  title: string;
  exercises: Exercise[];
}

export interface ExerciseLibraryEntry {
  name: string;
  muscles: string[];
  instructions: string[];
  mistakes: string[];
  alternatives: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  equipment: string[];
  category: Exercise['category'];
}

/** Core lifts auto-tracked from real logged sets — no seeded values. */
export const TRACKED_PR_LIFTS = [
  'Bench Press',
  'Squat',
  'Deadlift',
  'Pull-Ups',
  'Dead Hang',
  'Lat Pulldown',
] as const;

export const PR_LIFTS = TRACKED_PR_LIFTS;

export type PRLift = (typeof TRACKED_PR_LIFTS)[number];

export const REP_BASED_PR_LIFTS: PRLift[] = ['Pull-Ups', 'Dead Hang'];

export const EXERCISE_TO_PR: Record<string, PRLift> = {
  'Dumbbell Bench Press': 'Bench Press',
  'Bench Press': 'Bench Press',
  'Incline Dumbbell Press': 'Bench Press',
  'Barbell Squat': 'Squat',
  Squat: 'Squat',
  'Goblet Squats': 'Squat',
  'Romanian Deadlift': 'Deadlift',
  Deadlift: 'Deadlift',
  'Pull-Ups': 'Pull-Ups',
  'Dead Hangs': 'Dead Hang',
  'Dead Hang': 'Dead Hang',
  'Lat Pulldown': 'Lat Pulldown',
};
