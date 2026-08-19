export { WORKOUTS, WARM_UPS, PROGRAM_GUIDE, DOUBLE_PROGRESSION } from "./program";
export type { WarmUpMove, WarmUpProtocol } from "./types";

export const QUOTES = [
  "EARN YOUR SLEEP.",
  "THE MAT DOES NOT LIE.",
  "PRESSURE CREATES DIAMONDS.",
  "TRAIN LIKE THE NO. 2 CONTENDER.",
  "OBSTACLES ARE OPPORTUNITIES.",
  "FATIGUE MAKES COWARDS OF US ALL.",
  "DO NOT PRAY FOR AN EASY LIFE, PRAY FOR THE STRENGTH TO ENDURE A DIFFICULT ONE."
];

export const RANKS = [
  { minLvl: 1, name: "WHITE BELT" },
  { minLvl: 5, name: "BLUE BELT" },
  { minLvl: 15, name: "PURPLE BELT" },
  { minLvl: 30, name: "BROWN BELT" },
  { minLvl: 50, name: "BLACK BELT" },
  { minLvl: 100, name: "MAT LEGEND" }
];

export const DEFAULT_AVATARS = [
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=256&h=256",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=256&h=256",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=256&h=256",
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=256&h=256"
];

export interface RitualDef {
  id: string;
  name: string;
  description: string;
  icon: string; // Lucide icon name
}

export const DAILY_RITUALS: RitualDef[] = [
  {
    id: "hydration",
    name: "Hydration",
    description: "3L+ water today",
    icon: "Droplets"
  },
  {
    id: "sleep",
    name: "Sleep Protocol",
    description: "7–9h restful sleep",
    icon: "Moon"
  },
  {
    id: "mindfulness",
    name: "Mind Stillness",
    description: "10 min breathing",
    icon: "Brain"
  },
  {
    id: "nutrition",
    name: "Clean Fuel",
    description: "High-protein meals",
    icon: "Apple"
  }
];

export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  milestoneType: 'reps' | 'streak' | 'level' | 'warmups' | 'weight';
  targetValue: number;
  badgeName: string;
  badgeColor: string; // Tailwind gradient classes
  textColor: string;  // Text color on badge
  badgeIcon: string;  // Lucide icon name
  badgeGlow: string;  // Tailwind shadow/glow effect
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: "reps_100",
    name: "Dojo Initiate",
    description: "Complete a total of 100 reps of combat exercises",
    milestoneType: "reps",
    targetValue: 100,
    badgeName: "100 REPS BRONZE",
    badgeColor: "from-amber-800 to-amber-700",
    textColor: "text-amber-100",
    badgeIcon: "Target",
    badgeGlow: "shadow-amber-900/30 border-amber-800/40"
  },
  {
    id: "reps_500",
    name: "Savage Striker",
    description: "Complete a total of 500 reps of combat exercises",
    milestoneType: "reps",
    targetValue: 500,
    badgeName: "500 REPS SILVER",
    badgeColor: "from-zinc-400 to-zinc-200",
    textColor: "text-zinc-950",
    badgeIcon: "Dumbbell",
    badgeGlow: "shadow-zinc-500/30 border-zinc-300/40"
  },
  {
    id: "reps_1000",
    name: "Centurion of Steel",
    description: "Complete a total of 1,000 reps of combat exercises",
    milestoneType: "reps",
    targetValue: 1000,
    badgeName: "1,000 REPS GOLD",
    badgeColor: "from-amber-400 via-yellow-300 to-orange-400",
    textColor: "text-amber-950",
    badgeIcon: "Trophy",
    badgeGlow: "shadow-amber-500/40 border-amber-300/50"
  },
  {
    id: "streak_3",
    name: "Iron Consistency",
    description: "Build a consecutive 3-day workout activity streak",
    milestoneType: "streak",
    targetValue: 3,
    badgeName: "3-DAY STREAK",
    badgeColor: "from-orange-600 to-rose-600",
    textColor: "text-orange-50",
    badgeIcon: "Zap",
    badgeGlow: "shadow-orange-600/30 border-orange-500/40"
  },
  {
    id: "streak_7",
    name: "Path of the Ascendant",
    description: "Build a consecutive 7-day workout activity streak",
    milestoneType: "streak",
    targetValue: 7,
    badgeName: "7-DAY MYSTIC",
    badgeColor: "from-purple-600 via-fuchsia-600 to-pink-600",
    textColor: "text-purple-50",
    badgeIcon: "Flame",
    badgeGlow: "shadow-fuchsia-500/40 border-fuchsia-400/50"
  },
  {
    id: "level_5",
    name: "Temple Master",
    description: "Elevate your character level to lvl 5 or higher",
    milestoneType: "level",
    targetValue: 5,
    badgeName: "LEVEL 5 GURU",
    badgeColor: "from-indigo-600 via-blue-600 to-cyan-500",
    textColor: "text-indigo-50",
    badgeIcon: "Award",
    badgeGlow: "shadow-indigo-500/40 border-indigo-400/50"
  },
  {
    id: "warmups_3",
    name: "Synovial Sentinel",
    description: "Complete 3 full dojo warm-up routine protocols",
    milestoneType: "warmups",
    targetValue: 3,
    badgeName: "WARMUP ELITE",
    badgeColor: "from-emerald-600 to-teal-500",
    textColor: "text-emerald-50",
    badgeIcon: "Activity",
    badgeGlow: "shadow-emerald-500/30 border-emerald-400/40"
  },
  {
    id: "weight_150",
    name: "Titan Destroyer",
    description: "Log any heavy combat lift with 150 lbs or more",
    milestoneType: "weight",
    targetValue: 150,
    badgeName: "150+ LBS MASS",
    badgeColor: "from-rose-700 via-red-600 to-orange-500",
    textColor: "text-rose-50",
    badgeIcon: "Dumbbell",
    badgeGlow: "shadow-rose-600/40 border-rose-500/50"
  }
];


