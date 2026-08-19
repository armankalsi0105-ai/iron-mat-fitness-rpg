import { Exercise, WarmUpProtocol, WorkoutDay } from "./types";

export const DOUBLE_PROGRESSION =
  "Double progression: start near the low end of the range with about the prescribed RIR. Add reps first. When every set hits the top of the range with clean technique, add the smallest load jump and return toward the low end. Never add weight if form breaks.";

type LiftInput = {
  name: string;
  category: Exercise["category"];
  sets: number;
  reps: string;
  restSec: number;
  rir: string;
  technique: string;
  timer?: number;
  stopwatch?: boolean;
};

function lift(input: LiftInput): Exercise {
  return {
    name: input.name,
    spec: `${input.sets} × ${input.reps}`,
    category: input.category,
    sets: input.sets,
    restSec: input.restSec,
    rir: input.rir,
    technique: input.technique,
    progression: DOUBLE_PROGRESSION,
    timer: input.timer,
    stopwatch: input.stopwatch,
  };
}

export const PROGRAM_GUIDE = {
  name: "IronPath Home Gym",
  equipment:
    "Mikolo M4 2.0 functional trainer, dual cables, Smith machine, pull-up bar, adjustable bench, barbell, plates, dumbbells, lat bar, D-handles, rope.",
  overload: DOUBLE_PROGRESSION,
  weeks: [
    {
      week: 1,
      title: "Establish",
      detail:
        "Learn each setup. Pick weights that leave 2–3 reps in reserve. Stay at the low-to-mid end of every range. Film one compound lift if you can.",
    },
    {
      week: 2,
      title: "Add reps",
      detail:
        "Keep the same loads. Push toward the top of each range while holding RIR. Add weight only if you already hit the top last week with room to spare.",
    },
    {
      week: 3,
      title: "Overload",
      detail:
        "When all sets hit the top of the range cleanly, add the smallest plate jump and drop back toward the low end. Isolation lifts can add a rep instead of load.",
    },
    {
      week: 4,
      title: "Consolidate",
      detail:
        "Hold last week’s best loads. Do not chase PRs. If wrestling practice was hard, drop the last set of isolation work. Next block restarts at week-1 RIR with the new weights.",
    },
  ],
  recovery: {
    sleep: "7.5–9 hours. Growth happens off the floor. Keep the same bedtime on rest days.",
    hydration: "3L+ of water on training days. Extra 500ml around practice.",
    restDays:
      "Friday is full recovery: easy walk, mobility, no max sets. Light shadow motion or technique is fine; skip extra lifting.",
    soreness:
      "Soreness is not a reason to skip compounds. Reduce range or load 10% if a joint hurts. Sharp pain = stop that lift.",
    fatigue:
      "If bar speed dies and RIR hits 0 early, end the exercise. Do not grind a third ugly set.",
    missedWeek:
      "Missed 3+ sessions: resume the last weights that felt easy, treat the next session as week 1 (extra RIR), and skip isolation finishers until you feel current.",
  },
  wrestling: {
    hardPractice:
      "After a brutal practice: keep the first two compounds, cut isolation to 1 set, skip optional closers (push-ups, extra curls, extra core).",
    inSeason:
      "In-season: cap sessions at ~50 minutes. Drop the last set of every isolation movement. Keep RDLs, rows, split squats, and Pallof work — they transfer.",
    sameDay:
      "Lift after practice, not before. If you must lift first, cut volume in half and skip lunges/step-ups.",
    notConditioning:
      "This is a strength block. Do not add burpees, circuits, or extra finishers. Wrestling practice already covers conditioning.",
  },
};

export const WORKOUTS: Record<string, WorkoutDay> = {
  Tuesday: {
    tag: "PUSH",
    title: "Chest + Biceps",
    focus: "Primary press, incline, cables, then lengthened curls",
    durationMin: 65,
    notes: "No extra triceps today. Leave 1–3 reps in reserve on every set.",
    exercises: [
      lift({
        name: "Smith Machine Bench Press",
        category: "push",
        sets: 3,
        reps: "6–10",
        restSec: 180,
        rir: "2–3",
        technique:
          "Feet planted, slight arch, bar over mid-chest. Lower in 3 seconds, pause 1s, press without bouncing. Stop 1–2 cm off the chest if your shoulders complain.",
      }),
      lift({
        name: "Incline Dumbbell Press",
        category: "push",
        sets: 3,
        reps: "8–12",
        restSec: 120,
        rir: "1–3",
        technique:
          "Bench at 30–45°. Dumbbells start over shoulders, not face. Lower to the outside of the chest, press up and slightly in. Do not flare elbows to 90°.",
      }),
      lift({
        name: "Cable Chest Fly",
        category: "push",
        sets: 3,
        reps: "10–15",
        restSec: 90,
        rir: "1–2",
        technique:
          "Pulleys at chest height, slight elbow bend that never changes. Hug a barrel, squeeze 1s at the midline, return until you feel a stretch — no shoulder dump forward.",
      }),
      lift({
        name: "Push-Ups",
        category: "push",
        sets: 2,
        reps: "8–15",
        restSec: 75,
        rir: "1–2",
        technique:
          "Body one line, hands under shoulders. Chest to a fist-height from the floor. Elevate hands on the bench if you cannot hold RIR 1–2 for 8 reps.",
      }),
      lift({
        name: "Incline Dumbbell Curls",
        category: "pull",
        sets: 3,
        reps: "8–12",
        restSec: 90,
        rir: "1–3",
        technique:
          "Bench ~45–60°. Arms hang fully. Curl without swinging the shoulder forward. Lower all the way — this is the lengthened biceps work.",
      }),
      lift({
        name: "Bayesian Cable Curls",
        category: "pull",
        sets: 3,
        reps: "10–15",
        restSec: 75,
        rir: "1–2",
        technique:
          "Low pulley, D-handle, step forward so the arm is behind the torso. Curl to the shoulder, keep the elbow from drifting. Control the stretch on the way down.",
      }),
    ],
  },
  Wednesday: {
    tag: "PULL",
    title: "Back + Triceps",
    focus: "Vertical pull, rows, then triceps — no extra conditioning",
    durationMin: 70,
    notes: "If pull-ups drop below 5 clean reps, switch the remaining sets to lat pulldown.",
    exercises: [
      lift({
        name: "Pull-Ups",
        category: "pull",
        sets: 3,
        reps: "5–10",
        restSec: 180,
        rir: "2–3",
        technique:
          "Dead hang, scapula down, chest to the bar. Lower all the way. Neutral or slightly wider than shoulder grip. Substitute lat pulldown at the same reps if you cannot hold RIR 2.",
      }),
      lift({
        name: "Seated Cable Row",
        category: "pull",
        sets: 3,
        reps: "8–12",
        restSec: 120,
        rir: "1–3",
        technique:
          "Neutral D-handles or lat bar. Torso tall, pull to the lower ribs, squeeze 1s, reach forward without rounding the low back.",
      }),
      lift({
        name: "Chest-Supported Dumbbell Row",
        category: "pull",
        sets: 3,
        reps: "8–12",
        restSec: 90,
        rir: "1–3",
        technique:
          "Chest on an incline bench. Pull dumbbells toward hips, not armpits. Pause at the top. No torso heave.",
      }),
      lift({
        name: "Straight-Arm Cable Pulldown",
        category: "pull",
        sets: 2,
        reps: "10–15",
        restSec: 75,
        rir: "1–2",
        technique:
          "High pulley, slight elbow bend. Sweep the bar to the thighs with the lats. Ribs down — do not turn this into a crunch.",
      }),
      lift({
        name: "Face Pulls",
        category: "pull",
        sets: 2,
        reps: "12–15",
        restSec: 60,
        rir: "1–2",
        technique:
          "Rope at face height. Pull to the forehead, elbows high, externally rotate at the end (thumbs back). Light enough to feel rear delts, not traps.",
      }),
      lift({
        name: "Rope Pushdowns",
        category: "push",
        sets: 3,
        reps: "10–15",
        restSec: 75,
        rir: "1–2",
        technique:
          "Elbows pinned to ribs. Spread the rope at the bottom, squeeze 1s, stop before the elbows drift forward.",
      }),
      lift({
        name: "Cable Overhead Extensions",
        category: "push",
        sets: 2,
        reps: "10–15",
        restSec: 75,
        rir: "1–2",
        technique:
          "Rope on a low or mid pulley, face away, arms overhead. Only the elbows move. Keep ribs down so the low back does not arch.",
      }),
    ],
  },
  Thursday: {
    tag: "LEGS",
    title: "Legs + Core",
    focus: "Squat, hinge, single-leg, then anti-extension core",
    durationMin: 70,
    notes: "This is the heavy lower day. Monday is the athletic lower day — do not add extra quad work tonight.",
    exercises: [
      lift({
        name: "Smith Machine Squat",
        category: "legs",
        sets: 3,
        reps: "6–10",
        restSec: 180,
        rir: "2–3",
        technique:
          "Bar on upper traps, feet slightly in front of the bar path. Sit between the hips, knees track over toes, stand without shooting the hips first. Depth: hip crease at or just below the knee if heels stay down.",
      }),
      lift({
        name: "Romanian Deadlift",
        category: "legs",
        sets: 3,
        reps: "8–12",
        restSec: 150,
        rir: "2–3",
        technique:
          "Barbell against the legs, soft knees that never change. Hinge until the hamstrings load — usually mid-shin. Squeeze glutes to stand. Neutral neck.",
      }),
      lift({
        name: "Bulgarian Split Squat",
        category: "legs",
        sets: 3,
        reps: "8–12 / leg",
        restSec: 120,
        rir: "1–3",
        technique:
          "Rear foot on the bench, most weight on the front heel. Torso slightly forward. Front knee tracks the toes. Alternate legs; rest starts after both sides.",
      }),
      lift({
        name: "Calf Raises",
        category: "legs",
        sets: 3,
        reps: "10–15",
        restSec: 60,
        rir: "1–2",
        technique:
          "Smith or dumbbell, full stretch at the bottom (2s), rise onto the big toe, pause 1s. No bouncing.",
      }),
      lift({
        name: "Hanging Knee Raises",
        category: "cardio",
        sets: 3,
        reps: "8–12",
        restSec: 75,
        rir: "1–2",
        technique:
          "Active hang, posteriorly tilt the pelvis, knees to hip height or higher without swinging. Slow lower.",
      }),
      lift({
        name: "Pallof Press",
        category: "cardio",
        sets: 2,
        reps: "8–12 / side",
        restSec: 60,
        rir: "1–2",
        technique:
          "Cable at chest height, stand sideways, press the handle straight out and hold 1s. Hips and ribs stay square — the cable should try to rotate you and fail.",
      }),
    ],
  },
  Friday: {
    tag: "REST",
    title: "Rest / Recovery",
    focus: "Walk, mobility, sleep — no extra lifting",
    durationMin: 35,
    notes: "Do not add a hidden workout. Wrestling practice already taxes you.",
    exercises: [
      lift({
        name: "Easy Walk",
        category: "cardio",
        sets: 1,
        reps: "20–30 min",
        restSec: 0,
        rir: "—",
        technique: "Nasal breathing, easy pace. This is blood flow, not cardio training.",
      }),
      lift({
        name: "Stretching & Mobility",
        category: "legs",
        sets: 1,
        reps: "10–15 min",
        restSec: 0,
        rir: "—",
        technique:
          "Hips, T-spine, lats, and pecs. 45–60s per position. No aggressive stretching of badly sore tissue.",
      }),
    ],
  },
  Saturday: {
    tag: "SHOULDERS",
    title: "Shoulders + Arms",
    focus: "Press, laterals, rear delts, then modest arm work",
    durationMin: 60,
    notes: "Arms are already trained Tue/Wed — keep these sets crisp, not junk volume.",
    exercises: [
      lift({
        name: "Dumbbell Shoulder Press",
        category: "push",
        sets: 3,
        reps: "6–10",
        restSec: 150,
        rir: "2–3",
        technique:
          "Seated or standing. Start at ear height, press up without shrugging. Glutes tight. Stop just short of lockout if it pinches.",
      }),
      lift({
        name: "Cable Lateral Raises",
        category: "push",
        sets: 3,
        reps: "10–15",
        restSec: 75,
        rir: "1–2",
        technique:
          "D-handle on a low pulley, slight lean away. Raise to just below shoulder height, pinky slightly up. Slow lower. Light weight wins.",
      }),
      lift({
        name: "Cable Rear-Delt Fly",
        category: "pull",
        sets: 3,
        reps: "10–15",
        restSec: 75,
        rir: "1–2",
        technique:
          "Cross-body high or mid pulleys, slight elbow bend. Sweep out to a T. Do not yank with the lower back.",
      }),
      lift({
        name: "Face Pulls",
        category: "pull",
        sets: 2,
        reps: "12–15",
        restSec: 60,
        rir: "1–2",
        technique:
          "Same as Wednesday: rope to the face, thumbs back. This is shoulder-health volume for wrestling ties.",
      }),
      lift({
        name: "Dumbbell Curls",
        category: "pull",
        sets: 2,
        reps: "8–12",
        restSec: 75,
        rir: "1–2",
        technique: "Standing, elbows at the sides. No torso swing. Supinate as you curl.",
      }),
      lift({
        name: "Hammer Curls",
        category: "grip",
        sets: 2,
        reps: "8–12",
        restSec: 75,
        rir: "1–2",
        technique:
          "Neutral grip, thumbs up. Great for brachialis and grip that carries to hand-fighting. Control the lower half.",
      }),
      lift({
        name: "Rope Pushdowns",
        category: "push",
        sets: 2,
        reps: "10–15",
        restSec: 60,
        rir: "1–2",
        technique: "Short triceps dose. Elbows glued to ribs, spread the rope at the bottom.",
      }),
    ],
  },
  Sunday: {
    tag: "UPPER",
    title: "Upper Body",
    focus: "Balanced push/pull at moderate volume before Monday legs",
    durationMin: 60,
    notes: "Stay 1–2 RIR extra vs Tuesday/Wednesday. This is support volume, not a second max-effort upper day.",
    exercises: [
      lift({
        name: "Dumbbell Bench Press",
        category: "push",
        sets: 3,
        reps: "8–12",
        restSec: 120,
        rir: "2–3",
        technique:
          "Flat bench. Dumbbells over mid-chest, wrists stacked. Lower with control; do not bounce off the pecs.",
      }),
      lift({
        name: "Lat Pulldown",
        category: "pull",
        sets: 3,
        reps: "8–12",
        restSec: 120,
        rir: "1–3",
        technique:
          "Slight lean, pull the bar to the upper chest, elbows toward hips. Full stretch at the top. No shrugging the bar down.",
      }),
      lift({
        name: "Single-Arm Cable Row",
        category: "pull",
        sets: 2,
        reps: "8–12 / arm",
        restSec: 75,
        rir: "1–2",
        technique:
          "D-handle, square hips, row to the hip. Pause. This covers the side that lags on bilateral rows.",
      }),
      lift({
        name: "Dumbbell Lateral Raises",
        category: "push",
        sets: 2,
        reps: "10–15",
        restSec: 60,
        rir: "1–2",
        technique: "Soft elbows, raise to ~80°. Lean slightly forward. No kipping on the last reps.",
      }),
      lift({
        name: "Cable Chest Fly",
        category: "push",
        sets: 2,
        reps: "10–15",
        restSec: 75,
        rir: "1–2",
        technique: "Same setup as Tuesday. Treat it as a pump, not a max stretch fight.",
      }),
      lift({
        name: "Cable Curls",
        category: "pull",
        sets: 2,
        reps: "10–15",
        restSec: 60,
        rir: "1–2",
        technique: "Bar or D-handles on a low pulley. Elbows still. Squeeze 1s at the top.",
      }),
    ],
  },
  Monday: {
    tag: "ATHLETIC",
    title: "Legs + Athleticism + Core",
    focus: "Single-leg strength, posterior chain, grip, anti-rotation — not metcon",
    durationMin: 65,
    notes: "No burpees or circuits. Quality lunges and carries beat extra sweat.",
    exercises: [
      lift({
        name: "Goblet Squat",
        category: "legs",
        sets: 3,
        reps: "8–12",
        restSec: 120,
        rir: "2–3",
        technique:
          "Dumbbell at the chest, elbows down. Sit between the hips. This is lighter than Thursday’s Smith squat — own the depth.",
      }),
      lift({
        name: "Walking Lunges",
        category: "legs",
        sets: 3,
        reps: "8–12 / leg",
        restSec: 120,
        rir: "1–3",
        technique:
          "Dumbbells at the sides. Long enough stride that the back knee drops under the hip. Front heel stays down. Controlled, not a race.",
      }),
      lift({
        name: "Step-Ups",
        category: "legs",
        sets: 2,
        reps: "8–12 / leg",
        restSec: 90,
        rir: "1–2",
        technique:
          "Bench or stable box ~knee height. Drive through the working heel. Do not push off the trailing foot. Slow lower.",
      }),
      lift({
        name: "Farmer Carries",
        category: "grip",
        sets: 3,
        reps: "30s",
        restSec: 75,
        rir: "1–2",
        technique:
          "Heavy dumbbells, tall posture, ribs down, walk slow. Crush the handles. Stop if you start leaning.",
        timer: 30,
      }),
      lift({
        name: "Cable Crunches",
        category: "cardio",
        sets: 3,
        reps: "10–15",
        restSec: 60,
        rir: "1–2",
        technique:
          "Rope at a high pulley, kneel. Crunch the ribs to the pelvis — do not yank with the arms.",
      }),
      lift({
        name: "Dead Bugs",
        category: "cardio",
        sets: 2,
        reps: "8–12 / side",
        restSec: 45,
        rir: "1–2",
        technique:
          "Low back glued to the floor. Opposite arm and leg reach long without the ribs flaring. Exhale on the reach.",
      }),
    ],
  },
};

export const WARM_UPS: Record<string, WarmUpProtocol> = {
  PUSH: {
    title: "Chest prep",
    focus: "Blood flow, then ramp the Smith bench",
    routine: [
      { name: "Easy march + arm swings", duration: "60s", cue: "Raise heart rate without fatigue" },
      { name: "Push-up to downward dog", duration: "45s", cue: "Open the chest, press the floor away" },
      { name: "Band-free shoulder circles + cuff rotations", duration: "45s", cue: "Elbows at 90°, rotate slowly" },
      { name: "Smith bench ramp sets", duration: "2–3 sets", cue: "Empty bar × 8, ~50% × 5, ~75% × 3 — then work sets" },
    ],
  },
  PULL: {
    title: "Back prep",
    focus: "Scapula and hang, then ramp pull-ups",
    routine: [
      { name: "Scapular pull-ups", duration: "8 reps", cue: "Dead hang, shrug the shoulders down without bending elbows" },
      { name: "Cat-camel + T-spine opener", duration: "45s", cue: "Move the mid-back, not the low back" },
      { name: "Light face pulls or reverse fly", duration: "12 reps", cue: "Wake rear delts before rows" },
      { name: "Pull-up / pulldown ramp", duration: "2 sets", cue: "Easy 5, then a slightly harder 3 — leave plenty in the tank" },
    ],
  },
  LEGS: {
    title: "Lower-body prep",
    focus: "Hips and ankles, then ramp the squat",
    routine: [
      { name: "World's Greatest Stretch", duration: "4 / side", cue: "Lunge, elbow inside the front foot, rotate the chest up" },
      { name: "Bodyweight squat + hip pry", duration: "8 reps", cue: "Sit deep, drive knees out" },
      { name: "Glute bridge", duration: "8 reps", cue: "Pause 2s at the top" },
      { name: "Smith squat ramp", duration: "2–3 sets", cue: "Bar × 8, ~50% × 5, ~75% × 3" },
    ],
  },
  REST: {
    title: "Recovery flow",
    focus: "Decompress, not train",
    routine: [
      { name: "Nasal walk-in-place or easy walk", duration: "3 min", cue: "Should feel conversational" },
      { name: "90/90 hip switches", duration: "60s", cue: "Slow, no forcing" },
      { name: "Child's pose to T-spine rotation", duration: "60s", cue: "Breathe into the ribs" },
      { name: "Easy dead hang", duration: "20s", cue: "Optional. Shoulders active, no max effort" },
    ],
  },
  SHOULDERS: {
    title: "Shoulder prep",
    focus: "Cuff first, then ramp the press",
    routine: [
      { name: "Arm swings + scapular clocks", duration: "45s", cue: "Keep the neck long" },
      { name: "Cable or dumbbell external rotations", duration: "12 / side", cue: "Elbow pinned, light load" },
      { name: "Light lateral raises", duration: "12 reps", cue: "Stop below shoulder height" },
      { name: "Shoulder press ramp", duration: "2 sets", cue: "Very light × 8, moderate × 4" },
    ],
  },
  UPPER: {
    title: "Upper-body prep",
    focus: "Short mixed ramp — this is a moderate day",
    routine: [
      { name: "Jumping jacks or march", duration: "45s", cue: "Just enough to get warm" },
      { name: "Scap pull-ups + push-up to pike", duration: "6 each", cue: "Quality, not sweat" },
      { name: "Light fly or reverse fly", duration: "12 reps", cue: "Grease the shoulder joints" },
      { name: "First-lift ramp", duration: "2 sets", cue: "Easy dumbbell press × 8, then × 5" },
    ],
  },
  ATHLETIC: {
    title: "Athletic lower prep",
    focus: "Single-leg balance, then ramp goblet squats",
    routine: [
      { name: "Leg swings front and side", duration: "8 / leg", cue: "Loose hips, tall torso" },
      { name: "Reverse lunge bodyweight", duration: "6 / leg", cue: "Match the pattern you will load" },
      { name: "Glute bridge or bird-dog", duration: "6 / side", cue: "Brace before you move" },
      { name: "Goblet squat ramp", duration: "2 sets", cue: "Light × 8, then working-weight feeler × 4" },
    ],
  },
};
