import { Exercise, ExerciseLogUnit } from '../types';

const NAME_LOG_UNITS: Record<string, ExerciseLogUnit> = {
  'Dead Hangs': 'sec',
  Plank: 'sec',
  'Mountain Climbers': 'sec',
  'Bear Crawls': 'sec',
  '20-30 Minute Walk': 'min',
  'Stretching & Mobility': 'min',
  'Foam Rolling': 'min',
};

export function getExerciseLogUnit(ex: Exercise): ExerciseLogUnit {
  if (ex.logUnit) return ex.logUnit;
  if (NAME_LOG_UNITS[ex.name]) return NAME_LOG_UNITS[ex.name];
  if (ex.timer) return 'sec';
  return 'reps';
}

export function logUnitLabel(unit: ExerciseLogUnit): string {
  switch (unit) {
    case 'sec':
      return 'sec';
    case 'min':
      return 'min';
    default:
      return 'reps';
  }
}

export function logUnitFieldLabel(unit: ExerciseLogUnit): string {
  switch (unit) {
    case 'sec':
      return 'Seconds';
    case 'min':
      return 'Minutes';
    default:
      return 'Reps';
  }
}

export function logUnitNumpadTitle(unit: ExerciseLogUnit): string {
  switch (unit) {
    case 'sec':
      return 'SECONDS';
    case 'min':
      return 'MINUTES';
    default:
      return 'REPS';
  }
}

/**
 * Pull a sensible default amount from a spec string when the athlete hasn't
 * logged one, e.g. "12" → 12, "8–10" → 8, "12/leg" → 12, "45 sec" → 45.
 * Returns null for non-numeric specs like "max".
 */
export function defaultAmountFromSpec(spec: string): number | null {
  if (/\bmax\b/i.test(spec)) return null;
  const m = spec.match(/(\d+)/);
  return m ? parseInt(m[1], 10) : null;
}

export function isMaxSpec(spec: string): boolean {
  return /\bmax\b/i.test(spec);
}

/** Resolve reps/sec/min for logging a set — null means athlete must log first. */
export function resolveLoggedAmount(
  ex: Exercise,
  savedReps: string | undefined
): number | null {
  const parsed = parseInt(savedReps ?? '', 10);
  if (!isNaN(parsed) && parsed > 0) return parsed;
  if (isMaxSpec(ex.spec)) return null;
  return defaultAmountFromSpec(ex.spec);
}

export interface WeightLabel {
  field: string;
  hint: string;
  unit: string;
}

/** Clarify whether weight is per dumbbell, bar total, stack, etc. */
export function getWeightLabel(exerciseName: string): WeightLabel {
  const n = exerciseName.toLowerCase();
  if (n.includes('barbell') || n === 'romanian deadlift') {
    return { field: 'Bar weight', hint: 'Total on bar (bar + plates)', unit: 'lbs' };
  }
  if (n.includes('dumbbell') || n.includes('goblet')) {
    return { field: 'Weight', hint: 'Per dumbbell', unit: 'lbs' };
  }
  if (n.includes('lat pulldown') || n.includes('cable') || n.includes('machine')) {
    return { field: 'Weight', hint: 'Stack / pin setting', unit: 'lbs' };
  }
  if (n.includes('farmer')) {
    return { field: 'Weight', hint: 'Per hand', unit: 'lbs' };
  }
  return { field: 'Weight', hint: 'Working load', unit: 'lbs' };
}
