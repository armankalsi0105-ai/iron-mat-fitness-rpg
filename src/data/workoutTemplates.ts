import { AthleteProfile, EquipmentItem } from '../types';
import { WorkoutDay } from '../types';
import { WORKOUTS } from '../data';

export interface WorkoutTemplate {
  id: string;
  name: string;
  description: string;
  sport?: string;
  schedule: Record<string, WorkoutDay>;
}

/** Equipment required per exercise name (lowercase keys). */
export const EXERCISE_EQUIPMENT: Record<string, EquipmentItem[]> = {
  'Lat Pulldown': ['lat-pulldown', 'cable'],
  'Barbell Row': ['barbell'],
  'One-Arm Dumbbell Row': ['dumbbells', 'bench'],
  'Seated Cable Row': ['cable'],
  'Hammer Curls': ['dumbbells'],
  'Dumbbell Curls': ['dumbbells'],
  'Farmer Carries': ['dumbbells'],
  'Dead Hangs': ['pull-up-bar', 'bodyweight'],
  'Incline Dumbbell Press': ['dumbbells', 'bench'],
  'Dumbbell Bench Press': ['dumbbells', 'bench'],
  'Dumbbell Shoulder Press': ['dumbbells'],
  'Lateral Raises': ['dumbbells'],
  'Push-Ups': ['bodyweight'],
  'Cable Tricep Pushdowns': ['cable'],
  'Dumbbell Tricep Kickbacks': ['dumbbells'],
  'Plank Shoulder Taps': ['bodyweight'],
  'Barbell Squat': ['barbell', 'rack'],
  'Romanian Deadlift': ['barbell'],
  'Step Ups': ['bench', 'bodyweight'],
  'Goblet Squats': ['dumbbells'],
  'Calf Raises': ['bodyweight'],
  'Hanging Knee Raises': ['pull-up-bar', 'bodyweight'],
  Plank: ['bodyweight'],
  'Russian Twists': ['bodyweight'],
  Burpees: ['bodyweight'],
  'Mountain Climbers': ['bodyweight'],
  'Jump Squats': ['bodyweight'],
  'Bear Crawls': ['bodyweight'],
  '20-30 Minute Walk': ['bodyweight'],
  'Stretching & Mobility': ['bodyweight'],
  'Foam Rolling': ['bodyweight'],
  'Pull-Ups': ['pull-up-bar', 'bodyweight'],
};

export const EQUIPMENT_OPTIONS: { id: EquipmentItem; label: string }[] = [
  { id: 'dumbbells', label: 'Dumbbells' },
  { id: 'bench', label: 'Bench' },
  { id: 'rack', label: 'Squat rack' },
  { id: 'barbell', label: 'Barbell' },
  { id: 'cable', label: 'Cable machine' },
  { id: 'lat-pulldown', label: 'Lat pulldown' },
  { id: 'pull-up-bar', label: 'Pull-up bar' },
  { id: 'bodyweight', label: 'Bodyweight only' },
];

export const WORKOUT_TEMPLATES: WorkoutTemplate[] = [
  {
    id: 'weekly-default',
    name: 'Weekly Split',
    description: 'Pull / Push / Legs rotation with athletic conditioning.',
    schedule: WORKOUTS,
  },
  {
    id: 'ppl',
    name: 'Push Pull Legs',
    description: 'Classic 3-day strength split repeated twice weekly.',
    schedule: {
      Monday: WORKOUTS.Monday,
      Tuesday: WORKOUTS.Sunday,
      Wednesday: WORKOUTS.Tuesday,
      Thursday: WORKOUTS.Monday,
      Friday: WORKOUTS.Sunday,
      Saturday: WORKOUTS.Tuesday,
      Sunday: WORKOUTS.Saturday,
    },
  },
  {
    id: 'upper-lower',
    name: 'Upper / Lower',
    description: 'Alternate upper and lower body sessions.',
    schedule: {
      Monday: { tag: 'PUSH', title: 'Upper Body', exercises: [...WORKOUTS.Monday.exercises, ...WORKOUTS.Sunday.exercises.slice(0, 4)] },
      Tuesday: WORKOUTS.Tuesday,
      Wednesday: WORKOUTS.Saturday,
      Thursday: { tag: 'PULL', title: 'Upper Body B', exercises: WORKOUTS.Sunday.exercises },
      Friday: WORKOUTS.Tuesday,
      Saturday: WORKOUTS.Wednesday,
      Sunday: WORKOUTS.Saturday,
    },
  },
  {
    id: 'wrestling',
    name: 'Wrestling Performance',
    description: 'Grip, posterior chain, and conditioning for mat sports.',
    sport: 'Wrestling',
    schedule: {
      ...WORKOUTS,
      Sunday: {
        ...WORKOUTS.Sunday,
        title: 'Grip & Chain Dominance',
        exercises: [
          ...WORKOUTS.Sunday.exercises.slice(0, 6),
          { name: 'Farmer Carries', spec: '50 yd', category: 'grip', sets: 4 },
          { name: 'Dead Hangs', spec: 'max sec', category: 'grip', sets: 4, bodyweight: true, logUnit: 'sec' },
        ],
      },
      Wednesday: {
        tag: 'ATHLETIC',
        title: 'Mat Conditioning',
        exercises: [
          { name: 'Bear Crawls', spec: '40 sec', category: 'cardio', sets: 3, bodyweight: true, timer: 40, logUnit: 'sec' },
          { name: 'Burpees', spec: '8', category: 'cardio', sets: 3, bodyweight: true },
          { name: 'Farmer Carries', spec: '40 yd', category: 'grip', sets: 4 },
          { name: 'Dead Hangs', spec: 'max sec', category: 'grip', sets: 4, bodyweight: true, logUnit: 'sec' },
          { name: 'Jump Squats', spec: '6', category: 'legs', sets: 3, bodyweight: true },
          { name: 'Mountain Climbers', spec: '30 sec', category: 'cardio', sets: 2, bodyweight: true, timer: 30, logUnit: 'sec' },
          { name: 'Push-Ups', spec: 'max', category: 'push', sets: 2, bodyweight: true },
          { name: 'Plank', spec: '60 sec', category: 'cardio', sets: 2, bodyweight: true, timer: 60, logUnit: 'sec' },
        ],
      },
    },
  },
  {
    id: 'football',
    name: 'Football Power',
    description: 'Explosive lower body and pressing volume.',
    sport: 'Football',
    schedule: {
      Monday: {
        ...WORKOUTS.Tuesday,
        title: 'Power Lower — Monday',
        exercises: [
          { name: 'Barbell Squat', spec: '5', category: 'legs', sets: 5 },
          { name: 'Romanian Deadlift', spec: '5', category: 'legs', sets: 4 },
          { name: 'Jump Squats', spec: '6', category: 'legs', sets: 3, bodyweight: true },
          { name: 'Step Ups', spec: '10/leg', category: 'legs', sets: 2, bodyweight: true },
          { name: 'Goblet Squats', spec: '10', category: 'legs', sets: 2 },
          { name: 'Calf Raises', spec: '15', category: 'legs', sets: 2, bodyweight: true },
          { name: 'Hanging Knee Raises', spec: '12', category: 'legs', sets: 2, bodyweight: true },
          { name: 'Plank', spec: '45 sec', category: 'cardio', sets: 2, bodyweight: true, timer: 45, logUnit: 'sec' },
        ],
      },
      Tuesday: WORKOUTS.Monday,
      Wednesday: WORKOUTS.Wednesday,
      Thursday: {
        ...WORKOUTS.Tuesday,
        title: 'Posterior Chain — Thursday',
        exercises: [
          { name: 'Romanian Deadlift', spec: '6', category: 'legs', sets: 5 },
          { name: 'Barbell Squat', spec: '3', category: 'legs', sets: 4 },
          { name: 'Step Ups', spec: '12/leg', category: 'legs', sets: 2, bodyweight: true },
          { name: 'Goblet Squats', spec: '12', category: 'legs', sets: 2 },
          { name: 'Calf Raises', spec: '20', category: 'legs', sets: 2, bodyweight: true },
          { name: 'Hanging Knee Raises', spec: '15', category: 'legs', sets: 2, bodyweight: true },
          { name: 'Russian Twists', spec: '20', category: 'cardio', sets: 2, bodyweight: true },
          { name: 'Plank', spec: '45 sec', category: 'cardio', sets: 2, bodyweight: true, timer: 45, logUnit: 'sec' },
        ],
      },
      Friday: {
        ...WORKOUTS.Friday,
        title: 'Friday Press & Explosiveness',
        exercises: [
          { name: 'Dumbbell Bench Press', spec: '5', category: 'push', sets: 5 },
          { name: 'Incline Dumbbell Press', spec: '6', category: 'push', sets: 4 },
          { name: 'Dumbbell Shoulder Press', spec: '5', category: 'push', sets: 4 },
          { name: 'Push-Ups', spec: 'max', category: 'push', sets: 2, bodyweight: true },
          { name: 'Lateral Raises', spec: '15', category: 'push', sets: 2 },
          { name: 'Cable Tricep Pushdowns', spec: '10', category: 'push', sets: 2 },
          { name: 'Dumbbell Tricep Kickbacks', spec: '12', category: 'push', sets: 2 },
          { name: 'Plank Shoulder Taps', spec: '30', category: 'push', sets: 2, bodyweight: true },
        ],
      },
      Saturday: WORKOUTS.Sunday,
      Sunday: WORKOUTS.Saturday,
    },
  },
  {
    id: 'full-body',
    name: 'Full Body',
    description: 'Compound lifts every session — 3× per week.',
    schedule: {
      Monday: {
        tag: 'FULL',
        title: 'Full Body A',
        exercises: [
          WORKOUTS.Tuesday.exercises[0],
          WORKOUTS.Monday.exercises[1],
          WORKOUTS.Sunday.exercises[0],
          WORKOUTS.Monday.exercises[2],
        ],
      },
      Wednesday: {
        tag: 'FULL',
        title: 'Full Body B',
        exercises: [
          WORKOUTS.Tuesday.exercises[1],
          WORKOUTS.Monday.exercises[0],
          WORKOUTS.Sunday.exercises[6],
          WORKOUTS.Monday.exercises[7],
        ],
      },
      Friday: {
        tag: 'FULL',
        title: 'Full Body C',
        exercises: [
          WORKOUTS.Tuesday.exercises[0],
          WORKOUTS.Monday.exercises[1],
          WORKOUTS.Wednesday.exercises[0],
          WORKOUTS.Sunday.exercises[7],
        ],
      },
      Sunday: WORKOUTS.Saturday,
      Tuesday: WORKOUTS.Saturday,
      Thursday: WORKOUTS.Saturday,
      Saturday: WORKOUTS.Saturday,
    },
  },
];

export function getTemplateSchedule(templateId?: string): Record<string, WorkoutDay> {
  const tpl = WORKOUT_TEMPLATES.find((t) => t.id === templateId) ?? WORKOUT_TEMPLATES[0];
  return tpl.schedule;
}

function legacyEquipmentToList(equipment: string): EquipmentItem[] {
  if (equipment === 'Bodyweight') return ['bodyweight', 'pull-up-bar'];
  if (equipment === 'Dumbbells Only') return ['dumbbells', 'bench', 'bodyweight', 'pull-up-bar'];
  return EQUIPMENT_OPTIONS.map((o) => o.id);
}

function exerciseAllowed(name: string, available: Set<EquipmentItem>, bodyweight: boolean): boolean {
  if (bodyweight) return true;
  const needs = EXERCISE_EQUIPMENT[name];
  if (!needs || needs.length === 0) return true;
  return needs.every((item) => available.has(item));
}

export function filterExercisesByEquipment(
  workout: WorkoutDay,
  equipment: string,
  equipmentList?: EquipmentItem[]
): WorkoutDay {
  const list = equipmentList?.length ? equipmentList : legacyEquipmentToList(equipment);
  const available = new Set(list);

  if (list.length >= EQUIPMENT_OPTIONS.length - 1) return workout;

  const exercises = workout.exercises.filter((ex) =>
    exerciseAllowed(ex.name, available, !!ex.bodyweight)
  );

  if (exercises.length === 0) {
    return {
      ...workout,
      exercises: workout.exercises.filter((ex) => ex.bodyweight),
    };
  }

  return { ...workout, exercises };
}

export function suggestTemplateForSport(sport?: string): string {
  if (sport === 'Wrestling') return 'wrestling';
  if (sport === 'Football') return 'football';
  return 'weekly-default';
}
