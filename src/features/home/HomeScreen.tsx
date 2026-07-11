import React, { useMemo, memo, useState } from 'react';
import { Play, Flame, ChevronRight, TrendingUp, Heart, AlertTriangle, Scale, FileText } from 'lucide-react';
import { useVault } from '../../contexts/VaultContext';
import { useUI } from '../../contexts/UIContext';
import { useWorkoutDay } from '../../hooks/useWorkoutDay';
import { computeStreak, countWorkoutsInLastDays } from '../../utils/workoutDates';
import {
  computeConsistencyScore,
  generateInsights,
  generateWeeklyReport,
  getTodaysFocus,
  isStreakAtRisk,
  shouldShowWeeklyRecap,
} from '../../services/insightsService';
import { hasResumableSession, sessionProgress } from '../../services/workoutSessionService';
import { syncStructuredGoals } from '../../services/goalService';
import { computeRecoveryScore, getTodayRecovery } from '../../services/recoveryService';
import GoalProgress from '../../components/shared/GoalProgress';

function HomeScreen() {
  const { activeProfile, addBodyWeight } = useVault();
  const { setActiveTab, triggerToast } = useUI();
  const { currentDay, activeWorkout } = useWorkoutDay(activeProfile);
  const [bodyWeightInput, setBodyWeightInput] = useState('');

  const exercisesCount = activeWorkout.exercises.length;
  const estTime = Math.max(exercisesCount * 6, 20);
  const hasData = (activeProfile.completedWorkouts?.length ?? 0) > 0;

  const streak = useMemo(
    () => computeStreak(activeProfile.completedWorkouts ?? []),
    [activeProfile.completedWorkouts]
  );

  const weeklyWorkouts = useMemo(
    () => countWorkoutsInLastDays(activeProfile.completedWorkouts ?? [], 7),
    [activeProfile.completedWorkouts]
  );

  const consistency = useMemo(() => computeConsistencyScore(activeProfile), [activeProfile]);
  const insights = useMemo(() => generateInsights(activeProfile).slice(0, 2), [activeProfile]);
  const goals = useMemo(() => syncStructuredGoals(activeProfile), [activeProfile]);
  const todaysFocus = useMemo(() => getTodaysFocus(activeProfile), [activeProfile]);
  const streakAtRisk = useMemo(() => isStreakAtRisk(activeProfile), [activeProfile]);
  const showWeeklyRecap = useMemo(() => shouldShowWeeklyRecap(activeProfile), [activeProfile]);
  const weeklyReport = useMemo(() => generateWeeklyReport(activeProfile), [activeProfile]);

  const canResume = useMemo(
    () => hasResumableSession(activeProfile, activeWorkout, currentDay),
    [activeProfile, activeWorkout, currentDay]
  );

  const { pct: sessionPct } = useMemo(
    () => sessionProgress(activeProfile, activeWorkout, currentDay),
    [activeProfile, activeWorkout, currentDay]
  );

  const recovery = useMemo(() => getTodayRecovery(activeProfile), [activeProfile]);
  const recoveryScore = recovery ? computeRecoveryScore(recovery) : null;

  const unscheduledMissed = (activeProfile.missedWorkouts ?? []).filter((m) => !m.rescheduledTo);

  const lastBodyWeight = useMemo(() => {
    const logs = activeProfile.bodyWeightLogs ?? [];
    return logs.length > 0 ? logs[logs.length - 1] : null;
  }, [activeProfile.bodyWeightLogs]);

  const handleLogBodyWeight = () => {
    const wt = parseFloat(bodyWeightInput);
    if (isNaN(wt) || wt <= 0) {
      triggerToast('Enter a valid bodyweight.');
      return;
    }
    addBodyWeight(wt);
    setBodyWeightInput('');
    triggerToast(`Logged ${wt} lbs`);
  };

  return (
    <div className="space-y-5 pb-24">
      <div className="flex justify-between items-start pt-1">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">
            {activeProfile.name !== 'NEW ATHLETE' ? `Hi, ${activeProfile.name}` : 'Welcome'}
          </h1>
          <p className="text-zinc-500 text-sm">
            {activeProfile.sport || 'Athlete'} · {activeProfile.season?.replace('-', ' ') || 'offseason'}
          </p>
        </div>
        <span
          className={`text-sm font-bold flex items-center gap-1.5 bg-ntc-elevated border rounded-full px-3 py-2 min-h-[44px] ${
            streakAtRisk ? 'border-amber-500/50 text-amber-400' : 'border-ntc-border text-white'
          }`}
          aria-label={`${streak} day workout streak${streakAtRisk ? ', at risk' : ''}`}
        >
          <Flame size={14} className={streakAtRisk ? 'text-amber-400 fill-amber-400' : 'text-volt-500 fill-volt-500'} />
          {streak}d
        </span>
      </div>

      {streakAtRisk && (
        <div
          role="status"
          className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-start gap-3"
        >
          <AlertTriangle size={18} className="text-amber-400 shrink-0 mt-0.5" aria-hidden />
          <div>
            <p className="text-sm font-bold text-amber-400">Streak at risk</p>
            <p className="text-sm text-zinc-400 mt-1">
              You haven&apos;t logged a workout in 2+ days. One session today keeps your {streak}-day streak alive.
            </p>
          </div>
        </div>
      )}

      <div className="bg-ntc-elevated border border-volt-500/20 rounded-2xl p-4">
        <span className="text-xs font-semibold text-volt-500 uppercase">Today&apos;s focus</span>
        <p className="text-sm text-zinc-200 mt-2 leading-relaxed">{todaysFocus}</p>
      </div>

      <div className="bg-ntc-elevated border border-ntc-border rounded-2xl p-4">
        <span className="text-xs font-semibold text-volt-500 uppercase">Today · {currentDay}</span>
        <h2 className="text-xl font-black text-white mt-1">{activeWorkout.title}</h2>
        <p className="text-sm text-zinc-400 mt-1">
          {exercisesCount} exercises · ~{estTime} min · {activeWorkout.tag}
        </p>
        {canResume && (
          <p className="text-xs text-volt-500 mt-2 font-semibold">Resume — {sessionPct}% complete</p>
        )}
        <button
          onClick={() => setActiveTab('workout')}
          className="w-full mt-4 py-4 bg-white hover:bg-zinc-100 text-black font-bold text-base rounded-full flex items-center justify-center gap-2 min-h-[52px]"
        >
          <Play size={18} fill="currentColor" />
          {canResume ? 'Resume workout' : 'Start workout'}
        </button>
      </div>

      {unscheduledMissed.length > 0 && (
        <div className="bg-ntc-elevated border border-amber-500/30 rounded-2xl p-4">
          <p className="text-sm font-bold text-amber-400 mb-1">Missed session</p>
          <p className="text-sm text-zinc-400">
            You missed a workout on {unscheduledMissed[unscheduledMissed.length - 1].date}. Reschedule from Progress or start today&apos;s session.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('progress')}
            className="mt-3 text-xs font-bold text-volt-500 min-h-[44px] px-1"
          >
            View in Progress →
          </button>
        </div>
      )}

      {showWeeklyRecap && (
        <button
          type="button"
          onClick={() => setActiveTab('progress')}
          className="w-full bg-ntc-elevated border border-ntc-border rounded-2xl p-4 flex items-center justify-between min-h-[44px] text-left"
        >
          <div className="flex items-center gap-3">
            <FileText size={18} className="text-volt-500 shrink-0" />
            <div>
              <p className="text-sm font-bold text-white">Weekly recap ready</p>
              <p className="text-xs text-zinc-500 mt-0.5">
                {weeklyReport.workouts} workouts · {weeklyReport.consistencyScore}% consistency
              </p>
            </div>
          </div>
          <ChevronRight size={16} className="text-zinc-600 shrink-0" />
        </button>
      )}

      {recoveryScore !== null && (
        <button
          type="button"
          onClick={() => setActiveTab('progress')}
          className="w-full bg-ntc-elevated border border-ntc-border rounded-2xl p-4 flex items-center justify-between min-h-[44px] text-left"
        >
          <div className="flex items-center gap-2">
            <Heart size={16} className="text-volt-500" />
            <span className="text-sm text-zinc-400">Recovery score</span>
          </div>
          <span className="text-xl font-black text-volt-500">{recoveryScore}</span>
        </button>
      )}

      <div className="bg-ntc-elevated border border-ntc-border rounded-2xl p-4">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Scale size={16} className="text-volt-500" />
            <span className="text-sm font-bold text-white">Quick log bodyweight</span>
          </div>
          {lastBodyWeight ? (
            <span className="text-xs text-zinc-500">
              Last: {lastBodyWeight.weight} lbs ({lastBodyWeight.date})
            </span>
          ) : null}
        </div>
        <div className="flex gap-2">
          <input
            type="number"
            inputMode="decimal"
            placeholder="lbs"
            value={bodyWeightInput}
            onChange={(e) => setBodyWeightInput(e.target.value)}
            aria-label="Bodyweight in pounds"
            className="flex-1 bg-ntc border border-ntc-border rounded-xl px-3 py-2.5 text-sm min-h-[44px]"
          />
          <button
            type="button"
            onClick={handleLogBodyWeight}
            className="bg-white text-black px-5 rounded-full text-sm font-bold min-h-[44px]"
          >
            Log
          </button>
        </div>
      </div>

      <GoalProgress goals={goals} />

      {hasData ? (
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-ntc-elevated border border-ntc-border rounded-2xl p-4">
            <span className="text-[10px] text-zinc-500 uppercase">This week</span>
            <p className="text-2xl font-black text-white mt-1">{weeklyWorkouts}</p>
            <p className="text-[10px] text-zinc-500">workouts</p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('progress')}
            className="bg-ntc-elevated border border-ntc-border rounded-2xl p-4 text-left min-h-[44px]"
          >
            <div className="flex justify-between">
              <TrendingUp size={14} className="text-zinc-500" />
              <ChevronRight size={14} className="text-zinc-600" />
            </div>
            <p className="text-2xl font-black text-volt-500 mt-2">{consistency}%</p>
            <p className="text-[10px] text-zinc-500">consistency</p>
          </button>
        </div>
      ) : (
        <div className="bg-ntc-elevated border border-dashed border-ntc-border rounded-2xl p-6 text-center">
          <p className="text-sm font-bold text-white">No workouts logged yet</p>
          <p className="text-sm text-zinc-500 mt-2">
            Tap Start workout above to log your first session. Your streak, PRs, and insights unlock from real training data.
          </p>
        </div>
      )}

      {insights.length > 0 && (
        <div className="bg-ntc-elevated border border-ntc-border rounded-2xl p-4">
          <h3 className="text-xs font-semibold text-zinc-500 uppercase mb-2">Insights</h3>
          {insights.map((i) => (
            <p key={i} className="text-sm text-zinc-300 leading-relaxed">
              {i}
            </p>
          ))}
        </div>
      )}

      <p className="text-[11px] text-zinc-600 text-center px-4 leading-relaxed">
        All training data and progress photos stay on this device — nothing is uploaded unless you use AI Coach.
      </p>
    </div>
  );
}

export default memo(HomeScreen);
