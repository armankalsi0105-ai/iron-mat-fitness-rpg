import React, { useState, useMemo, useCallback } from 'react';
import {
  Play, Pause, Check, ChevronDown, ChevronUp, Flame,
  CheckCircle2, Calendar,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CharacterProfile, WorkoutDay } from '../types';
import { WARM_UPS } from '../data';
import {
  getDateKeyForWeekday,
  computeProgramStreak,
  toDateKey,
  startOfDay,
  DayOfWeek,
  TRAINING_WEEK_DAYS,
  getMesocycleWeek,
} from '../schedule';
import ProgramGuide from './ProgramGuide';
import PremiumCard from './ui/PremiumCard';
import SectionHeader from './ui/SectionHeader';
import Button from './ui/Button';
import CelebrationModal from './ui/CelebrationModal';
import ExerciseCard from './ui/ExerciseCard';

interface WorkoutScreenProps {
  activeProfile: CharacterProfile;
  currentDay: string;
  setCurrentDay: (day: string) => void;
  activeWorkout: WorkoutDay;
  updateActiveProfile: (updater: (prev: CharacterProfile) => CharacterProfile) => void;
  triggerToast: (msg: string) => void;
  checkedWarmups: Record<string, boolean>;
  setCheckedWarmups: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  isWarmupOpen: boolean;
  setIsWarmupOpen: (open: boolean) => void;
  startRestTimer: (seconds?: number) => void;
  isSynthRunning: boolean;
  synthTrack: string;
  setSynthTrack: (track: string) => void;
  handleInitSynthAudio: () => void;
  handleStopSynthAudio: () => void;
  setCuesModalState: (state: { isOpen: boolean; exerciseName: string; category: string }) => void;
  onViewProgress: () => void;
  programStarted: boolean;
  daysUntilStart: number;
}

const daysOfWeek = TRAINING_WEEK_DAYS;

/** Appends a completed-workout log for the given date (deduped) and refreshes the streak. */
function withWorkoutLogged(
  profile: CharacterProfile,
  dateKey: string,
  dayName: string,
  setCount: number
): CharacterProfile {
  const existing = profile.completedWorkouts || [];
  if (existing.some((cw) => cw.date === dateKey)) return profile;
  const completedWorkouts = [...existing, { date: dateKey, dayName, count: setCount }];
  return {
    ...profile,
    completedWorkouts,
    streak: computeProgramStreak(completedWorkouts),
  };
}

export default function WorkoutScreen({
  activeProfile,
  currentDay,
  setCurrentDay,
  activeWorkout,
  updateActiveProfile,
  triggerToast,
  checkedWarmups,
  setCheckedWarmups,
  isWarmupOpen,
  setIsWarmupOpen,
  startRestTimer,
  isSynthRunning,
  synthTrack,
  setSynthTrack,
  handleInitSynthAudio,
  handleStopSynthAudio,
  setCuesModalState,
  onViewProgress,
  programStarted,
  daysUntilStart,
}: WorkoutScreenProps) {
  const [expandedExercise, setExpandedExercise] = useState<number | null>(0);
  const [showCelebration, setShowCelebration] = useState(false);

  const activeProtocol = WARM_UPS[activeWorkout.tag] || { title: '', focus: '', routine: [] };
  const currentWarmups = activeProtocol.routine;

  // Set logs are keyed by the concrete date this weekday falls on within the
  // current week, so the board resets naturally every week.
  const dayDateKey = useMemo(() => getDateKeyForWeekday(currentDay as DayOfWeek), [currentDay]);
  const todayKey = toDateKey(startOfDay(new Date()));
  const isFutureDay = dayDateKey > todayKey;

  const setKey = useCallback(
    (exIdx: number, sIdx: number) => `${dayDateKey}-${exIdx}-${sIdx}`,
    [dayDateKey]
  );

  const totalSets = useMemo(
    () => activeWorkout.exercises?.reduce((sum, ex) => sum + ex.sets, 0) || 0,
    [activeWorkout]
  );

  const completedSetsCount = useMemo(
    () =>
      Object.entries(activeProfile.completedSets || {}).filter(
        ([k, done]) => done && k.startsWith(dayDateKey)
      ).length,
    [activeProfile.completedSets, dayDateKey]
  );

  const progressPct = totalSets > 0 ? Math.round((completedSetsCount / totalSets) * 100) : 0;
  const isComplete = totalSets > 0 && completedSetsCount >= totalSets;

  const guardLogging = (): boolean => {
    if (!programStarted) {
      triggerToast('Logging unlocks when the program starts.');
      return false;
    }
    if (isFutureDay) {
      triggerToast(`${currentDay}'s session unlocks on the day.`);
      return false;
    }
    return true;
  };

  const handleToggleWarmup = (item: string) => {
    if (!guardLogging()) return;

    const wasChecked = !!checkedWarmups[item];
    const nextCheck = { ...checkedWarmups, [item]: !wasChecked };
    setCheckedWarmups(nextCheck);

    // Only count *full* protocols toward the warm-up achievement.
    const isFull = (state: Record<string, boolean>) =>
      currentWarmups.length > 0 &&
      currentWarmups.every((_, idx) => state[`${currentDay}-${idx}`]);
    const protocolDelta = isFull(nextCheck) ? 1 : isFull(checkedWarmups) ? -1 : 0;

    updateActiveProfile((prev) => ({
      ...prev,
      xp: Math.max(0, (prev.xp || 0) + (!wasChecked ? 5 : -5)),
      warmupsCompleted: Math.max(0, (prev.warmupsCompleted || 0) + protocolDelta),
    }));
    if (!wasChecked) {
      triggerToast(protocolDelta > 0 ? 'Warm-up protocol complete! +5 XP' : '+5 XP · Warm-up done');
    }
  };

  const handleToggleSetComplete = useCallback(
    (exIdx: number, sIdx: number) => {
      if (!programStarted) {
        triggerToast('Set logging unlocks when the program starts.');
        return;
      }
      if (isFutureDay) {
        triggerToast(`${currentDay}'s session unlocks on the day.`);
        return;
      }
      const key = setKey(exIdx, sIdx);
      const alreadyDone = !!activeProfile.completedSets[key];
      const exercise = activeWorkout.exercises[exIdx];

      const repMatch = exercise.spec.match(/[×x]\s*(\d+)/i);
      const reps = repMatch ? parseInt(repMatch[1], 10) : 10;

      updateActiveProfile((prev) => {
        const nextSets = { ...prev.completedSets };
        if (alreadyDone) {
          delete nextSets[key];
        } else {
          nextSets[key] = true;
        }

        const savedWeight = parseFloat(prev.savedWeights[exercise.name] || '0') || 0;
        const exerciseXp = 20 + Math.floor(savedWeight * 0.1);
        const finalXpChange = !alreadyDone ? exerciseXp : -exerciseXp;

        const category = exercise.category;
        const nextAttrXp = { ...prev.attrXp };
        const nextAttributes = { ...prev.attributes };
        let finalAttrXp = (nextAttrXp[category] || 0) + (!alreadyDone ? 10 : -10);
        if (finalAttrXp >= 100) {
          finalAttrXp -= 100;
          nextAttributes[category] = (nextAttributes[category] || 1) + 1;
        } else if (finalAttrXp < 0) finalAttrXp = 0;
        nextAttrXp[category] = finalAttrXp;

        let nextProfile: CharacterProfile = {
          ...prev,
          xp: Math.max(0, (prev.xp || 0) + finalXpChange),
          completedSets: nextSets,
          totalReps: Math.max(0, (prev.totalReps || 0) + (!alreadyDone ? reps : -reps)),
          attrXp: nextAttrXp,
          attributes: nextAttributes,
        };

        // Auto-log the session on the calendar once every set is in.
        const doneCount = Object.entries(nextSets).filter(
          ([k, done]) => done && k.startsWith(dayDateKey)
        ).length;
        if (!alreadyDone && doneCount >= totalSets) {
          nextProfile = withWorkoutLogged(nextProfile, dayDateKey, currentDay, totalSets);
        }

        return nextProfile;
      });

      if (!alreadyDone) {
        const rest = exercise.restSec;
        if (rest && rest > 0) {
          triggerToast('Set logged · Rest timer started');
          startRestTimer(rest);
        } else {
          triggerToast('Set logged');
        }

        if (completedSetsCount + 1 >= totalSets) {
          setTimeout(() => setShowCelebration(true), 400);
        }
      }
    },
    [
      programStarted,
      isFutureDay,
      currentDay,
      dayDateKey,
      setKey,
      activeProfile.completedSets,
      activeWorkout,
      updateActiveProfile,
      triggerToast,
      startRestTimer,
      completedSetsCount,
      totalSets,
    ]
  );

  const logAllRemaining = () => {
    if (!guardLogging()) return;

    // Compute what's left up-front (outside the state updater) so counting is
    // deterministic and StrictMode-safe.
    const remaining: { exIdx: number; sIdx: number }[] = [];
    activeWorkout.exercises?.forEach((exercise, exIdx) => {
      for (let sIdx = 0; sIdx < exercise.sets; sIdx++) {
        if (!activeProfile.completedSets[setKey(exIdx, sIdx)]) {
          remaining.push({ exIdx, sIdx });
        }
      }
    });

    if (remaining.length === 0) {
      triggerToast('All sets already logged');
      return;
    }

    updateActiveProfile((prev) => {
      const nextSets = { ...prev.completedSets };
      let xpChange = 0;
      let repsChange = 0;
      const nextAttrXp = { ...prev.attrXp };
      const nextAttributes = { ...prev.attributes };

      remaining.forEach(({ exIdx, sIdx }) => {
        const exercise = activeWorkout.exercises[exIdx];
        nextSets[setKey(exIdx, sIdx)] = true;

        const savedWeight = parseFloat(prev.savedWeights[exercise.name] || '0') || 0;
        xpChange += 20 + Math.floor(savedWeight * 0.1);

        const repMatch = exercise.spec.match(/[×x]\s*(\d+)/i);
        repsChange += repMatch ? parseInt(repMatch[1], 10) : 10;

        const category = exercise.category;
        let attrXp = (nextAttrXp[category] || 0) + 10;
        if (attrXp >= 100) {
          attrXp -= 100;
          nextAttributes[category] = (nextAttributes[category] || 1) + 1;
        }
        nextAttrXp[category] = attrXp;
      });

      const nextProfile: CharacterProfile = {
        ...prev,
        completedSets: nextSets,
        xp: Math.max(0, (prev.xp || 0) + xpChange),
        totalReps: Math.max(0, (prev.totalReps || 0) + repsChange),
        attrXp: nextAttrXp,
        attributes: nextAttributes,
      };

      return withWorkoutLogged(nextProfile, dayDateKey, currentDay, totalSets);
    });

    triggerToast(`Logged ${remaining.length} sets`);
    setTimeout(() => setShowCelebration(true), 400);
  };

  return (
    <div className="space-y-4 pb-32 tab-content-enter">
      {!programStarted && (
        <PremiumCard variant="gradient" padding="md" className="border-amber-500/20">
          <div className="flex items-center gap-3">
            <Calendar size={18} className="text-amber-400 shrink-0" />
            <div>
              <p className="text-sm font-bold text-amber-400">Preview mode</p>
              <p className="text-[12px] text-zinc-400">
                Starts in {daysUntilStart} day{daysUntilStart !== 1 ? 's' : ''} — browse the plan now
              </p>
            </div>
          </div>
        </PremiumCard>
      )}

      {programStarted && isFutureDay && (
        <PremiumCard variant="gradient" padding="md" className="border-amber-500/20">
          <div className="flex items-center gap-3">
            <Calendar size={18} className="text-amber-400 shrink-0" />
            <div>
              <p className="text-sm font-bold text-amber-400">Upcoming session</p>
              <p className="text-[12px] text-zinc-400">
                Preview now — logging opens on {currentDay}
              </p>
            </div>
          </div>
        </PremiumCard>
      )}

      {/* Progress header + day picker */}
      <PremiumCard variant="glass" padding="md">
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider">
              {activeWorkout.tag} · Week {getMesocycleWeek()} · ~{activeWorkout.durationMin || 60} min
            </span>
            <h2 className="text-section font-bold text-white">{activeWorkout.title}</h2>
            {activeWorkout.focus && (
              <p className="text-[12px] text-zinc-500 mt-1 max-w-sm">{activeWorkout.focus}</p>
            )}
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-amber-400 tabular-nums">{progressPct}%</p>
            <p className="text-[10px] text-zinc-500">
              {completedSetsCount}/{totalSets} sets
            </p>
          </div>
        </div>
        <div className="h-2 bg-black/40 rounded-full overflow-hidden mb-4">
          <motion.div
            className="h-full bg-gradient-to-r from-amber-500 to-orange-400 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
        <div className="grid grid-cols-7 gap-1">
          {daysOfWeek.map((day) => {
            const isActive = currentDay === day;
            return (
              <button
                key={day}
                type="button"
                onClick={() => setCurrentDay(day)}
                aria-pressed={isActive}
                className={`relative min-h-[44px] rounded-xl text-[11px] font-bold cursor-pointer ${
                  isActive ? 'text-black' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="day-pill"
                    className="absolute inset-0 rounded-xl bg-amber-500"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                  />
                )}
                {!isActive && (
                  <span className="absolute inset-0 rounded-xl bg-white/[0.04]" />
                )}
                <span className="relative z-10">{day.slice(0, 3)}</span>
              </button>
            );
          })}
        </div>
      </PremiumCard>

      {activeWorkout.notes && (
        <p className="text-[12px] text-zinc-500 px-1">{activeWorkout.notes}</p>
      )}

      {/* Warm-up — compact */}
      {currentWarmups.length > 0 && (
        <PremiumCard variant="default" padding="md">
          <button
            type="button"
            onClick={() => setIsWarmupOpen(!isWarmupOpen)}
            className="w-full flex justify-between items-center touch-target cursor-pointer"
          >
            <SectionHeader
              title="Warm-Up"
              subtitle={activeProtocol.focus}
              icon={Flame}
              className="mb-0 text-left"
            />
            {isWarmupOpen ? <ChevronUp size={20} className="text-zinc-500" /> : <ChevronDown size={20} className="text-zinc-500" />}
          </button>
          <AnimatePresence>
            {isWarmupOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="space-y-2 mt-4 pt-4 border-t border-white/[0.06]">
                  {currentWarmups.map((w, idx) => {
                    const checkKey = `${currentDay}-${idx}`;
                    const isChecked = !!checkedWarmups[checkKey];
                    return (
                      <motion.button
                        key={idx}
                        type="button"
                        whileTap={{ scale: 0.985 }}
                        onClick={() => handleToggleWarmup(checkKey)}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl border cursor-pointer touch-target min-h-[52px] text-left ${
                          isChecked
                            ? 'bg-amber-500/10 border-amber-500/30'
                            : 'bg-black/30 border-white/[0.06] hover:border-white/[0.1]'
                        }`}
                      >
                        <span
                          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                            isChecked
                              ? 'bg-amber-500 text-black'
                              : 'bg-zinc-900 border border-white/[0.08] text-zinc-500'
                          }`}
                        >
                          <AnimatePresence mode="wait" initial={false}>
                            {isChecked ? (
                              <motion.span
                                key="check"
                                initial={{ scale: 0.4, opacity: 0, rotate: -20 }}
                                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                                exit={{ scale: 0.5, opacity: 0 }}
                                transition={{ type: 'spring', stiffness: 520, damping: 18 }}
                              >
                                <Check size={18} strokeWidth={3} />
                              </motion.span>
                            ) : (
                              <motion.span
                                key="num"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="text-xs font-bold tabular-nums"
                              >
                                {idx + 1}
                              </motion.span>
                            )}
                          </AnimatePresence>
                        </span>
                        <div className="min-w-0">
                          <p className={`text-sm font-semibold ${isChecked ? 'text-zinc-500 line-through' : 'text-white'}`}>
                            {w.name}
                          </p>
                          <p className="text-[11px] text-zinc-500 truncate">{w.duration} · {w.cue}</p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </PremiumCard>
      )}

      {/* Exercises */}
      <div className="space-y-3">
        {activeWorkout.exercises?.map((ex, exIdx) => {
          const setsDone = Array.from({ length: ex.sets }).filter(
            (_, sIdx) => activeProfile.completedSets[setKey(exIdx, sIdx)]
          ).length;

          return (
            <motion.div
              key={exIdx}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28, delay: Math.min(exIdx * 0.05, 0.3) }}
            >
            <ExerciseCard
              exercise={ex}
              setsDone={setsDone}
              savedWeight={activeProfile.savedWeights[ex.name] || ''}
              isExpanded={expandedExercise === exIdx}
              onToggleExpand={() =>
                setExpandedExercise(expandedExercise === exIdx ? null : exIdx)
              }
              onWeightChange={(val) =>
                updateActiveProfile((prev) => ({
                  ...prev,
                  savedWeights: { ...prev.savedWeights, [ex.name]: val },
                }))
              }
              onSetToggle={(sIdx) => handleToggleSetComplete(exIdx, sIdx)}
              onOpenCues={() =>
                setCuesModalState({
                  isOpen: true,
                  exerciseName: ex.name,
                  category: ex.category,
                })
              }
              isSetDone={(sIdx) =>
                !!activeProfile.completedSets[setKey(exIdx, sIdx)]
              }
            />
            </motion.div>
          );
        })}
      </div>

      <ProgramGuide compact={activeWorkout.tag !== 'REST'} />

      {/* Breathing synth — compact */}
      <PremiumCard variant="default" padding="md">
        <p className="text-[11px] text-zinc-500 mb-3">Rhythm synth for rest periods</p>
        <div className="flex flex-wrap gap-2 items-center">
          {['focus', 'combat', 'chill'].map((track) => (
            <motion.button
              key={track}
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => setSynthTrack(track)}
              className={`relative px-3 py-2 rounded-lg text-[10px] font-bold uppercase min-h-[44px] cursor-pointer ${
                synthTrack === track ? 'text-black' : 'text-zinc-400'
              }`}
            >
              {synthTrack === track && (
                <motion.span
                  layoutId="synth-pill"
                  className="absolute inset-0 rounded-lg bg-amber-500"
                  transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                />
              )}
              {synthTrack !== track && (
                <span className="absolute inset-0 rounded-lg bg-white/[0.04]" />
              )}
              <span className="relative z-10">{track}</span>
            </motion.button>
          ))}
          <Button
            variant={isSynthRunning ? 'danger' : 'secondary'}
            size="sm"
            icon={isSynthRunning ? <Pause size={14} /> : <Play size={14} />}
            onClick={() => (isSynthRunning ? handleStopSynthAudio() : handleInitSynthAudio())}
          >
            {isSynthRunning ? 'Stop' : 'Play'}
          </Button>
        </div>
      </PremiumCard>

      {/* Sticky primary actions */}
      <div
        className="fixed left-0 right-0 z-40 px-4 pb-2 pointer-events-none"
        style={{ bottom: 'calc(88px + env(safe-area-inset-bottom, 0px))' }}
      >
        <div className="max-w-4xl mx-auto flex gap-2 pointer-events-auto">
          {programStarted && !isFutureDay && !isComplete && (
            <Button
              variant="secondary"
              size="md"
              className="flex-1"
              onClick={logAllRemaining}
            >
              Finish All
            </Button>
          )}
          <Button
            size="lg"
            className="flex-[2]"
            icon={<CheckCircle2 size={20} />}
            onClick={() => {
              if (isComplete) setShowCelebration(true);
              else triggerToast(`${totalSets - completedSetsCount} sets remaining`);
            }}
          >
            {isComplete ? 'Workout Complete!' : `${progressPct}% Done`}
          </Button>
        </div>
      </div>

      <CelebrationModal
        isOpen={showCelebration}
        title="Session Crushed!"
        subtitle="Workout Complete"
        message={`You logged ${completedSetsCount} sets on ${activeWorkout.title}. Recovery starts now.`}
        onClose={() => setShowCelebration(false)}
        primaryAction={{
          label: 'View Progress',
          onClick: () => {
            setShowCelebration(false);
            onViewProgress();
          },
        }}
      />
    </div>
  );
}
