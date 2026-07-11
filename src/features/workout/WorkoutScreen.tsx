import React, { useEffect, useMemo, useState } from 'react';
import { Check, Info, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useVault } from '../../contexts/VaultContext';
import { useRestTimer } from '../../contexts/RestTimerContext';
import { useUI } from '../../contexts/UIContext';
import { useWorkoutDay } from '../../hooks/useWorkoutDay';
import { WARM_UPS } from '../../data';
import NumpadBottomSheet from '../../components/NumpadBottomSheet';
import WorkoutCompletionSheet, { CompletionData } from '../../components/workout/WorkoutCompletionSheet';
import { computeStreak, getTodayISO, makeSetKey } from '../../utils/workoutDates';
import { lightTap } from '../../utils/haptics';
import {
  defaultAmountFromSpec,
  getExerciseLogUnit,
  getWeightLabel,
  logUnitFieldLabel,
  logUnitLabel,
  logUnitNumpadTitle,
  resolveLoggedAmount,
} from '../../utils/exerciseUnits';
import {
  getPreviousPerformance,
  logSet,
  suggestWeight,
} from '../../services/progressionService';
import { computeWorkoutVolume, getPRsAchievedToday, maybeUpdatePRFromExercise } from '../../services/prService';
import { syncStructuredGoals } from '../../services/goalService';
import { suggestNextWorkoutDay } from '../../services/insightsService';
import {
  clearWorkoutSession,
  countCompletedSets,
  findCurrentIndices,
  saveWorkoutSession,
} from '../../services/workoutSessionService';
import { AthleteProfile, Exercise } from '../../types';
import { EXERCISE_LIBRARY } from '../../data/exerciseLibrary';

const REST_SECONDS = 90;

export default function WorkoutScreen() {
  const { activeProfile, updateActiveProfile } = useVault();
  const {
    triggerToast,
    setCuesModalState,
    setActiveTab,
  } = useUI();
  const { startRestTimer, dismissRestTimer } = useRestTimer();
  const { currentDay, setCurrentDay, activeWorkout, days } = useWorkoutDay(activeProfile);

  const [checkedWarmups, setCheckedWarmups] = useState<Record<string, boolean>>({});
  const [isWarmupOpen, setIsWarmupOpen] = useState(true);
  const [numpadOpenFor, setNumpadOpenFor] = useState<string | null>(null);
  const [numpadValue, setNumpadValue] = useState('');
  const [numpadMode, setNumpadMode] = useState<'weight' | 'reps'>('weight');
  const [completionData, setCompletionData] = useState<CompletionData | null>(null);
  const [noteDraft, setNoteDraft] = useState<string | null>(null);
  const [swapForIdx, setSwapForIdx] = useState<number | null>(null);

  const todayISO = getTodayISO();

  const totalSets = activeWorkout.exercises.reduce((s, e) => s + e.sets, 0);
  const doneSets = countCompletedSets(activeProfile, todayISO, currentDay);
  const completionPct = totalSets > 0 ? Math.min(100, Math.round((doneSets / totalSets) * 100)) : 0;

  const currentExerciseIdx = useMemo(() => {
    return findCurrentIndices(activeProfile, activeWorkout, currentDay).exerciseIdx;
  }, [activeWorkout, activeProfile.completedSets, todayISO, currentDay, activeProfile]);

  const isWorkoutFullyComplete = (sets: Record<string, boolean>) =>
    activeWorkout.exercises.every((ex, exIdx) =>
      Array.from({ length: ex.sets }).every(
        (_, sIdx) => !!sets[makeSetKey(todayISO, currentDay, exIdx, sIdx)]
      )
    );

  const handleToggleSetComplete = (exIdx: number, sIdx: number) => {
    const ex = activeWorkout.exercises[exIdx];
    const key = makeSetKey(todayISO, currentDay, exIdx, sIdx);
    const alreadyDone = !!activeProfile.completedSets[key];

    if (!alreadyDone) {
      const nextSets = { ...activeProfile.completedSets, [key]: true };
      const justFinished = isWorkoutFullyComplete(nextSets);
      let projected = activeProfile.completedWorkouts ?? [];
      const hasToday = projected.some((w) => w.date === todayISO);
      if (justFinished && !hasToday) {
        projected = [...projected, { date: todayISO, dayName: currentDay }];
      }
      const projectedStreak = computeStreak(projected);
      const weight = parseFloat(activeProfile.savedWeights[ex.name] || '0') || 0;
      const savedRepsRaw = activeProfile.workoutSession?.savedReps?.[ex.name];
      const reps = ex.bodyweight
        ? resolveLoggedAmount(ex, savedRepsRaw)
        : (() => {
            const parsed = parseInt(savedRepsRaw || '', 10);
            if (!isNaN(parsed) && parsed > 0) return parsed;
            return defaultAmountFromSpec(ex.spec) ?? 8;
          })();

      if (ex.bodyweight && reps === null) {
        triggerToast(`Log ${logUnitFieldLabel(getExerciseLogUnit(ex)).toLowerCase()} before completing this set`);
        return;
      }

      if (!ex.bodyweight && weight <= 0) {
        triggerToast('Log weight before completing this set');
        return;
      }
      const setEntry = {
        date: todayISO,
        exercise: ex.name,
        setIdx: sIdx,
        // Bodyweight work carries no external load — keep volume stats honest.
        weight: ex.bodyweight ? 0 : weight,
        reps: reps!,
        completed: true,
      };

      // Reset the session clock on the first logged set so browsing the plan
      // earlier in the day doesn't inflate workout duration.
      const isFirstSetToday = countCompletedSets(activeProfile, todayISO, currentDay) === 0;
      const startedAt = isFirstSetToday
        ? new Date().toISOString()
        : activeProfile.workoutSession?.startedAt ?? new Date().toISOString();

      updateActiveProfile((prev) => {
        let next: AthleteProfile = { ...prev, completedSets: nextSets };
        next = logSet(next, setEntry);
        if (ex.bodyweight) {
          next = maybeUpdatePRFromExercise(next, ex.name, reps, reps);
        } else if (weight > 0) {
          next = maybeUpdatePRFromExercise(next, ex.name, weight, reps);
        }

        let nextWorkouts = next.completedWorkouts ?? [];
        let lastActiveDate = next.lastActiveDate || '';
        if (justFinished && !nextWorkouts.some((w) => w.date === todayISO)) {
          const vol = computeWorkoutVolume(next, todayISO, currentDay);
          nextWorkouts = [
            ...nextWorkouts,
            {
              date: todayISO,
              dayName: currentDay,
              durationMs: Date.now() - new Date(startedAt).getTime(),
              volumeLoad: vol.volumeLoad,
              count: vol.totalSets,
            },
          ];
          lastActiveDate = todayISO;
        }

        next = {
          ...next,
          completedWorkouts: nextWorkouts,
          lastActiveDate,
          streak: computeStreak(nextWorkouts),
        };
        next = { ...next, structuredGoals: syncStructuredGoals(next) };
        if (justFinished) next = clearWorkoutSession(next);
        else {
          next = saveWorkoutSession(next, {
            day: currentDay,
            exerciseIdx: exIdx,
            setIdx: sIdx,
            startedAt,
            restTimer: { remaining: REST_SECONDS, max: REST_SECONDS, running: true },
          });
        }
        return next;
      });

      lightTap();

      if (justFinished) {
        dismissRestTimer();
        // Build the finished state locally so the sheet reflects the final set too.
        let finished: AthleteProfile = {
          ...activeProfile,
          completedSets: nextSets,
          setHistory: [...(activeProfile.setHistory ?? []), setEntry],
        };
        if (ex.bodyweight) {
          finished = maybeUpdatePRFromExercise(finished, ex.name, reps, reps);
        } else if (weight > 0) {
          finished = maybeUpdatePRFromExercise(finished, ex.name, weight, reps);
        }
        const vol = computeWorkoutVolume(finished, todayISO, currentDay);
        setCompletionData({
          title: activeWorkout.title,
          durationMs: Date.now() - new Date(startedAt).getTime(),
          totalSets: vol.totalSets,
          totalReps: vol.totalReps,
          volumeLoad: vol.volumeLoad,
          streak: projectedStreak,
          prsAchieved: getPRsAchievedToday(finished),
          nextWorkoutDay: suggestNextWorkoutDay(projected, days, currentDay),
        });
      } else {
        triggerToast('Set logged — rest timer started');
        startRestTimer(REST_SECONDS);
      }
      return;
    }

    // Untoggle: remove the set and roll back everything derived from it.
    updateActiveProfile((prev) => {
      const nextSets = { ...prev.completedSets };
      delete nextSets[key];

      // Today's workout is no longer complete — drop its completion record.
      const nextWorkouts = (prev.completedWorkouts ?? []).filter(
        (w) => !(w.date === todayISO && w.dayName === currentDay)
      );

      // Drop the matching set log so volume stats stay accurate.
      const setHistory = [...(prev.setHistory ?? [])];
      for (let i = setHistory.length - 1; i >= 0; i--) {
        const s = setHistory[i];
        if (s.date === todayISO && s.exercise === ex.name && s.setIdx === sIdx) {
          setHistory.splice(i, 1);
          break;
        }
      }

      const lastActiveDate = nextWorkouts.map((w) => w.date).sort().slice(-1)[0] ?? '';

      return {
        ...prev,
        completedSets: nextSets,
        completedWorkouts: nextWorkouts,
        setHistory,
        lastActiveDate,
        streak: computeStreak(nextWorkouts),
      };
    });
  };

  const activeProtocol = WARM_UPS[activeWorkout.tag] || { title: '', focus: '', routine: [] };
  const noteKey = `${todayISO}-${currentDay}`;

  // Each day keeps its own saved note — drop any in-progress draft when switching.
  useEffect(() => {
    setNoteDraft(null);
  }, [noteKey, activeProfile.id]);

  const openNumpad = (exName: string, mode: 'weight' | 'reps') => {
    setNumpadMode(mode);
    if (mode === 'reps') {
      setNumpadValue(activeProfile.workoutSession?.savedReps?.[exName] || '');
    } else {
      setNumpadValue(activeProfile.savedWeights[exName] || '');
    }
    setNumpadOpenFor(exName);
  };

  const currentEx = currentExerciseIdx >= 0 ? activeWorkout.exercises[currentExerciseIdx] : null;

  const buildSwapExercise = (altName: string, original: Exercise): Exercise | null => {
    const entry = EXERCISE_LIBRARY[altName];
    if (!entry) return null;
    const bodyweight = entry.equipment.some((e) => /bodyweight|pull-up/i.test(e)) && !entry.equipment.includes('Barbell');
    return {
      name: entry.name,
      spec: original.spec,
      category: entry.category,
      sets: original.sets,
      bodyweight: bodyweight || original.bodyweight,
      timer: original.timer,
      logUnit: original.logUnit,
    };
  };

  const handleSwapExercise = (exIdx: number, altName: string) => {
    const original = activeWorkout.exercises[exIdx];
    const replacement = buildSwapExercise(altName, original);
    if (!replacement) return;
    const swapKey = `${currentDay}-${exIdx}`;
    const setPrefix = `${todayISO}-${currentDay}-${exIdx}-`;
    updateActiveProfile((prev) => {
      const nextSets = { ...prev.completedSets };
      Object.keys(nextSets).forEach((k) => {
        if (k.startsWith(setPrefix)) delete nextSets[k];
      });
      return {
        ...prev,
        completedSets: nextSets,
        exerciseSwaps: { ...(prev.exerciseSwaps ?? {}), [swapKey]: replacement },
      };
    });
    setSwapForIdx(null);
    triggerToast(`Swapped to ${replacement.name}`);
  };

  return (
    <div className="space-y-5 pb-32">
      <div className="bg-ntc-elevated border border-ntc-border rounded-2xl p-4">
        <div className="flex justify-between items-center mb-3">
          <span className="text-xs text-zinc-500">{completionPct}% complete</span>
          <span className="text-xs text-volt-500 font-bold">
            {doneSets}/{totalSets} sets
          </span>
        </div>
        <div className="h-2 bg-zinc-800 rounded-full overflow-hidden mb-4">
          <div
            className="h-full bg-volt-500 transition-all"
            style={{ width: `${completionPct}%` }}
          />
        </div>
        <div className="flex gap-1 overflow-x-auto no-scrollbar">
          {days.map((day) => (
            <button
              key={day}
              onClick={() => {
                setCurrentDay(day);
                updateActiveProfile((prev) => saveWorkoutSession(prev, { day }));
              }}
              aria-pressed={currentDay === day}
              aria-label={day}
              className={`py-2.5 px-3 rounded-lg font-semibold text-xs flex-1 min-w-[44px] min-h-[44px] ${
                currentDay === day ? 'bg-white text-black' : 'text-zinc-400'
              }`}
            >
              {day.slice(0, 3)}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-ntc-elevated border border-ntc-border rounded-2xl p-4">
        <span className="text-xs text-volt-500 uppercase">{activeWorkout.tag}</span>
        <h2 className="text-xl font-black text-white">{activeWorkout.title}</h2>
        {currentEx && (
          <p className="text-sm text-zinc-400 mt-2">
            Current: {currentEx.name}
          </p>
        )}
      </div>

      {activeProtocol.routine.length > 0 && (
        <div className="bg-ntc-elevated border border-ntc-border rounded-2xl p-4">
          <button
            type="button"
            onClick={() => setIsWarmupOpen(!isWarmupOpen)}
            className="w-full flex justify-between items-center min-h-[44px]"
          >
            <h3 className="text-sm font-bold text-white">Warm-up</h3>
            <span className="text-xs text-zinc-500">{isWarmupOpen ? 'Hide' : 'Show'}</span>
          </button>
          <AnimatePresence>
            {isWarmupOpen && (
              <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} className="mt-3 space-y-2 overflow-hidden">
                {activeProtocol.routine.map((w, idx) => {
                  const ck = `${currentDay}-${idx}`;
                  const checked = !!checkedWarmups[ck];
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCheckedWarmups({ ...checkedWarmups, [ck]: !checked })}
                      className="w-full flex items-center gap-3 bg-ntc p-3 rounded-xl border border-ntc-border text-left min-h-[44px]"
                    >
                      <span
                        className={`h-6 w-6 rounded-md flex items-center justify-center border ${
                          checked ? 'bg-volt-500 border-volt-500 text-black' : 'border-zinc-700'
                        }`}
                      >
                        {checked && <Check size={12} />}
                      </span>
                      <span className={`text-sm ${checked ? 'line-through text-zinc-600' : 'text-white'}`}>
                        {w.name}
                      </span>
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {activeWorkout.exercises.map((ex, exIdx) => {
        const suggestion = suggestWeight(activeProfile, ex.name);
        const prevPerf = getPreviousPerformance(activeProfile, ex.name);
        const isCurrent = exIdx === currentExerciseIdx;
        const logUnit = getExerciseLogUnit(ex);
        const unitLabel = logUnitLabel(logUnit);
        const weightLabel = getWeightLabel(ex.name);
        const savedRepsDisplay = activeProfile.workoutSession?.savedReps?.[ex.name];

        return (
          <div
            key={exIdx}
            id={`exercise-${exIdx}`}
            className={`bg-ntc-elevated border rounded-2xl p-4 ${
              isCurrent ? 'border-volt-500/50 ring-1 ring-volt-500/20' : 'border-ntc-border'
            }`}
          >
            <div className="flex justify-between items-start gap-2 mb-3">
              <div>
                <h4 className="text-lg font-black text-white">{ex.name}</h4>
                <p className="text-xs text-zinc-500">
                  {ex.sets} × {ex.spec}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                {(EXERCISE_LIBRARY[ex.name]?.alternatives.length ?? 0) > 0 && (
                  <button
                    type="button"
                    onClick={() => setSwapForIdx(swapForIdx === exIdx ? null : exIdx)}
                    className="px-3 py-2 rounded-full border border-ntc-border text-xs text-zinc-400 min-h-[44px]"
                    aria-label={`Swap ${ex.name} for alternative`}
                    aria-expanded={swapForIdx === exIdx}
                  >
                    <RefreshCw size={14} className="inline mr-1" />
                    Swap
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setCuesModalState({ isOpen: true, exerciseName: ex.name, category: ex.category })
                  }
                  className="px-3 py-2 rounded-full border border-ntc-border text-xs text-zinc-400 min-h-[44px]"
                >
                  <Info size={14} className="inline mr-1" />
                  Cues
                </button>
              </div>
            </div>

            {swapForIdx === exIdx && (
              <div className="mb-3 flex flex-wrap gap-2">
                {EXERCISE_LIBRARY[ex.name]?.alternatives.map((alt) => (
                  <button
                    key={alt}
                    type="button"
                    onClick={() => handleSwapExercise(exIdx, alt)}
                    className="px-3 py-2 rounded-full bg-ntc border border-volt-500/30 text-xs text-white min-h-[44px] hover:border-volt-500"
                  >
                    {alt}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
              {!ex.bodyweight ? (
                <>
                  <button
                    type="button"
                    onClick={() => openNumpad(ex.name, 'weight')}
                    className="bg-ntc border border-ntc-border rounded-xl p-3 text-left min-h-[44px]"
                  >
                    <span className="text-[10px] text-zinc-500 block">{weightLabel.field}</span>
                    <span className="font-bold text-white">
                      {activeProfile.savedWeights[ex.name]
                        ? `${activeProfile.savedWeights[ex.name]} ${weightLabel.unit}`
                        : 'Tap to log'}
                    </span>
                    <span className="text-[10px] text-zinc-600 block">{weightLabel.hint}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openNumpad(ex.name, 'reps')}
                    className="bg-ntc border border-ntc-border rounded-xl p-3 text-left min-h-[44px]"
                  >
                    <span className="text-[10px] text-zinc-500 block">Reps</span>
                    <span className="font-bold text-white">
                      {savedRepsDisplay || defaultAmountFromSpec(ex.spec)?.toString() || 'Tap to log'}
                    </span>
                  </button>
                  <div className="col-span-2 bg-ntc border border-ntc-border rounded-xl p-3">
                    <span className="text-[10px] text-zinc-500 block">Suggested</span>
                    <span className="font-bold text-volt-500">
                      {suggestion.weight > 0 ? `${suggestion.weight} ${weightLabel.unit}` : '—'}
                    </span>
                    <span className="text-[10px] text-zinc-600 block">{suggestion.reason}</span>
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => openNumpad(ex.name, 'reps')}
                  className="bg-ntc border border-ntc-border rounded-xl p-3 text-left min-h-[44px]"
                >
                  <span className="text-[10px] text-zinc-500 block">{logUnitFieldLabel(logUnit)}</span>
                  <span className="font-bold text-white">
                    {activeProfile.workoutSession?.savedReps?.[ex.name] || 'Tap to log'}
                  </span>
                </button>
              )}
              {ex.bodyweight && (
                <div className="bg-ntc border border-ntc-border rounded-xl p-3">
                  <span className="text-[10px] text-zinc-500 block">Last logged</span>
                  <span className="font-bold text-volt-500">
                    {prevPerf ? `${prevPerf.reps ?? prevPerf.weight} ${unitLabel}` : '—'}
                  </span>
                  <span className="text-[10px] text-zinc-600 block">
                    {prevPerf ? `on ${prevPerf.date}` : 'Log your first set'}
                  </span>
                </div>
              )}
            </div>

            {prevPerf && !ex.bodyweight && (
              <p className="text-xs text-zinc-500 mb-3">
                Previous: {prevPerf.weight} lbs × {prevPerf.reps ?? '—'} on {prevPerf.date}
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              {Array.from({ length: ex.sets }).map((_, sIdx) => {
                const done = !!activeProfile.completedSets[makeSetKey(todayISO, currentDay, exIdx, sIdx)];
                return (
                  <button
                    key={sIdx}
                    onClick={() => handleToggleSetComplete(exIdx, sIdx)}
                    aria-label={`Set ${sIdx + 1}${done ? ' completed' : ''} — ${ex.name}`}
                    aria-pressed={done}
                    className={`h-11 w-11 rounded-full border font-bold text-xs min-h-[44px] min-w-[44px] ${
                      done
                        ? 'bg-volt-500/20 border-volt-500 text-volt-500'
                        : isCurrent
                          ? 'bg-volt-500/10 border-volt-500/40 text-white'
                          : 'bg-ntc border-ntc-border text-zinc-400'
                    }`}
                  >
                    {done ? '✓' : sIdx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      <div className="bg-ntc-elevated border border-ntc-border rounded-2xl p-4">
        <label className="text-xs text-zinc-500 block mb-2">Workout notes</label>
        <textarea
          value={noteDraft ?? activeProfile.workoutNotes?.[noteKey] ?? ''}
          onChange={(e) => setNoteDraft(e.target.value)}
          onBlur={() => {
            if (noteDraft === null) return;
            const trimmed = noteDraft.trim();
            updateActiveProfile((prev) => {
              const notes = { ...(prev.workoutNotes ?? {}) };
              if (trimmed) notes[noteKey] = trimmed;
              else delete notes[noteKey];
              return { ...prev, workoutNotes: notes };
            });
          }}
          placeholder="How did it feel?"
          className="w-full bg-ntc border border-ntc-border rounded-xl p-3 text-sm text-white min-h-[80px]"
        />
      </div>

      {currentEx && (
        <div className="fixed bottom-[calc(68px+env(safe-area-inset-bottom,0px))] left-0 right-0 z-30 px-4">
          <div className="max-w-4xl mx-auto bg-ntc-elevated border border-volt-500/40 rounded-2xl p-3 flex items-center justify-between gap-3 shadow-lg">
            <div className="min-w-0">
              <p className="text-[10px] text-volt-500 uppercase font-semibold">Active set</p>
              <p className="text-sm font-bold text-white truncate">{currentEx.name}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                const { setIdx } = findCurrentIndices(activeProfile, activeWorkout, currentDay);
                handleToggleSetComplete(currentExerciseIdx, setIdx);
              }}
              className="shrink-0 px-5 py-3 bg-volt-500 text-black font-bold rounded-full min-h-[44px] text-sm"
            >
              Log set
            </button>
          </div>
        </div>
      )}

      <NumpadBottomSheet
        isOpen={numpadOpenFor !== null}
        onClose={() => setNumpadOpenFor(null)}
        title={
          numpadOpenFor
            ? `${numpadMode === 'reps'
                ? (() => {
                    const loggedEx = activeWorkout.exercises.find((e) => e.name === numpadOpenFor);
                    if (loggedEx?.bodyweight) {
                      return logUnitNumpadTitle(getExerciseLogUnit(loggedEx));
                    }
                    return 'REPS';
                  })()
                : getWeightLabel(numpadOpenFor).field.toUpperCase()} — ${numpadOpenFor}`
            : 'LOG'
        }
        readoutLabel={
          numpadMode === 'reps'
            ? (() => {
                const loggedEx = activeWorkout.exercises.find((e) => e.name === numpadOpenFor);
                if (loggedEx?.bodyweight) return logUnitFieldLabel(getExerciseLogUnit(loggedEx));
                return 'Reps';
              })()
            : getWeightLabel(numpadOpenFor ?? '').field
        }
        unitSuffix={
          numpadMode === 'reps'
            ? (() => {
                const loggedEx = activeWorkout.exercises.find((e) => e.name === numpadOpenFor);
                if (loggedEx?.bodyweight) return logUnitLabel(getExerciseLogUnit(loggedEx));
                return '';
              })()
            : getWeightLabel(numpadOpenFor ?? '').unit
        }
        mode={numpadMode}
        value={numpadValue}
        onValueChange={setNumpadValue}
        onSave={() => {
          if (!numpadOpenFor) return;
          // PRs are awarded when a set is completed, not when a value is typed.
          if (numpadMode === 'reps') {
            const reps = parseInt(numpadValue, 10);
            const loggedEx = activeWorkout.exercises.find((e) => e.name === numpadOpenFor);
            const unit = loggedEx?.bodyweight ? getExerciseLogUnit(loggedEx) : 'reps';
            updateActiveProfile((prev) =>
              saveWorkoutSession(prev, {
                day: currentDay,
                savedReps: {
                  ...(prev.workoutSession?.savedReps ?? {}),
                  [numpadOpenFor]: numpadValue,
                },
              })
            );
            if (!isNaN(reps) && reps > 0) {
              triggerToast(
                `Saved: ${numpadValue}${loggedEx?.bodyweight ? ` ${logUnitLabel(unit)}` : ' reps'}`
              );
            }
          } else {
            const wt = parseFloat(numpadValue);
            const wl = getWeightLabel(numpadOpenFor);
            updateActiveProfile((prev) =>
              saveWorkoutSession(
                {
                  ...prev,
                  savedWeights: { ...prev.savedWeights, [numpadOpenFor]: numpadValue },
                },
                { day: currentDay }
              )
            );
            if (!isNaN(wt) && wt > 0) triggerToast(`Saved: ${numpadValue} ${wl.unit} (${wl.hint})`);
          }
        }}
      />

      <AnimatePresence>
        {completionData && (
          <WorkoutCompletionSheet
            data={completionData}
            onDone={() => setCompletionData(null)}
            onNextWorkout={() => {
              setCurrentDay(completionData.nextWorkoutDay);
              setCompletionData(null);
              setActiveTab('home');
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
