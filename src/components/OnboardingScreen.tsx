import React, { useState } from 'react';
import { AthleteProfile, EquipmentItem } from '../types';
import { ArrowRight, Dumbbell, User, Activity, Target } from 'lucide-react';
import { GOAL_PRESETS, createGoalsFromSelections } from '../services/goalService';
import { EQUIPMENT_OPTIONS, suggestTemplateForSport } from '../data/workoutTemplates';
import { generateDefaultAvatar, isDefaultAvatar } from '../utils/avatar';
import { getTodayISO } from '../utils/workoutDates';

interface OnboardingScreenProps {
  updateActiveProfile: (updater: (prev: AthleteProfile) => AthleteProfile) => void;
}

function equipmentPreset(list: EquipmentItem[]): 'Full Gym' | 'Dumbbells Only' | 'Bodyweight' {
  if (list.length <= 2 && list.includes('bodyweight')) return 'Bodyweight';
  if (!list.includes('barbell') && !list.includes('cable')) return 'Dumbbells Only';
  return 'Full Gym';
}

export default function OnboardingScreen({ updateActiveProfile }: OnboardingScreenProps) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [weight, setWeight] = useState('');
  const [goal, setGoal] = useState<'Strength' | 'Size' | 'Conditioning'>('Strength');
  const [sport, setSport] = useState<string>('General Strength');
  const [selectedGoals, setSelectedGoals] = useState<string[]>(['bench-135', 'pullups-10']);
  const [equipmentList, setEquipmentList] = useState<EquipmentItem[]>([
    'dumbbells',
    'bench',
    'barbell',
    'rack',
    'cable',
    'lat-pulldown',
    'pull-up-bar',
    'bodyweight',
  ]);

  const toggleGoal = (id: string) => {
    setSelectedGoals((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  };

  const toggleEquipment = (id: EquipmentItem) => {
    setEquipmentList((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );
  };

  const handleComplete = () => {
    const w = parseFloat(weight) || 0;
    const legacyEquipment = equipmentPreset(equipmentList);
    const structuredGoals = createGoalsFromSelections(selectedGoals);

    const finalName = name.trim().toUpperCase() || 'ATHLETE';

    updateActiveProfile((prev) => ({
      ...prev,
      name: finalName,
      avatarUrl: isDefaultAvatar(prev.avatarUrl)
        ? generateDefaultAvatar(finalName, prev.id)
        : prev.avatarUrl,
      weight: w > 0 ? w : undefined,
      goals: goal,
      equipment: legacyEquipment,
      equipmentList,
      sport,
      season: 'offseason' as const,
      templateId: suggestTemplateForSport(sport),
      bodyWeightLogs: w > 0 ? [{ date: getTodayISO(), weight: w }] : [],
      structuredGoals: structuredGoals.length
        ? structuredGoals
        : [{ id: 'sessions-12', label: '12 Sessions', target: 12, current: 0, unit: 'sessions' }],
      createdAt: prev.createdAt ?? new Date().toISOString(),
    }));
  };

  const canContinue =
    step === 1
      ? name.trim().length > 0
      : step === 3
        ? equipmentList.length > 0
        : true;

  return (
    <div className="fixed inset-0 z-[100] bg-ntc flex flex-col overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        aria-hidden
        style={{
          background:
            'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(205, 245, 0, 0.12), transparent 60%)',
        }}
      />

      <div className="relative z-10 flex flex-col flex-1 min-h-0 max-w-md w-full mx-auto px-5 pt-safe pb-safe">
        <header className="shrink-0 pt-10 pb-6 text-center">
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">IronPath</h1>
          <p className="text-zinc-500 text-sm mt-2 leading-relaxed">Let&apos;s set up your profile</p>
          <div
            className="flex justify-center gap-1.5 mt-6"
            role="progressbar"
            aria-valuenow={step}
            aria-valuemin={1}
            aria-valuemax={3}
          >
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-1 rounded-full transition-all duration-300 ${
                  i === step ? 'w-8 bg-volt-500' : i < step ? 'w-4 bg-volt-500/40' : 'w-2 bg-zinc-800'
                }`}
              />
            ))}
          </div>
        </header>

        <div className="flex-1 min-h-0 flex flex-col justify-center overflow-y-auto py-4">
          {step === 1 && (
            <div key="step-1" className="space-y-6 animate-step-in">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-black text-white mb-2 tracking-tight">About you</h2>
                <p className="text-zinc-500 text-sm leading-relaxed max-w-xs mx-auto">
                  Just your name to start — everything else is optional.
                </p>
              </div>

              <div className="space-y-3">
                <div className="bg-ntc-elevated border border-ntc-border rounded-2xl p-4 focus-within:border-volt-500/50 transition-colors">
                  <label htmlFor="onboarding-name" className="text-xs font-medium text-zinc-500 block mb-2">
                    Name
                  </label>
                  <div className="flex items-center gap-3">
                    <User size={18} className="text-zinc-500 shrink-0" />
                    <input
                      id="onboarding-name"
                      type="text"
                      value={name}
                      autoFocus
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full min-w-0 bg-transparent text-white font-semibold text-lg focus:outline-none placeholder-zinc-600"
                    />
                  </div>
                </div>

                <div className="bg-ntc-elevated border border-ntc-border rounded-2xl p-4 focus-within:border-volt-500/50 transition-colors">
                  <label htmlFor="onboarding-weight" className="text-xs font-medium text-zinc-500 block mb-2">
                    Current weight <span className="text-zinc-600">· optional</span>
                  </label>
                  <div className="flex items-center gap-3">
                    <Activity size={18} className="text-zinc-500 shrink-0" />
                    <input
                      id="onboarding-weight"
                      type="number"
                      inputMode="decimal"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      placeholder="185"
                      className="w-full min-w-0 bg-transparent text-white font-semibold text-lg focus:outline-none placeholder-zinc-600"
                    />
                    <span className="text-zinc-500 text-sm font-medium shrink-0">lbs</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div key="step-2" className="space-y-6 animate-step-in">
              <div className="text-center mb-4">
                <h2 className="text-2xl font-black text-white mb-2 tracking-tight">Your goals</h2>
                <p className="text-zinc-500 text-sm leading-relaxed max-w-xs mx-auto">
                  Pick strength targets — progress updates automatically from your workouts.
                </p>
              </div>

              <div className="space-y-2">
                {(['Strength', 'Size', 'Conditioning'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGoal(g)}
                    className={`w-full text-left p-3 rounded-xl border transition-all min-h-[44px] ${
                      goal === g
                        ? 'bg-volt-500/10 border-volt-500 text-white'
                        : 'bg-ntc-elevated border-ntc-border text-zinc-400'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Target size={18} className={goal === g ? 'text-volt-500' : 'text-zinc-600'} />
                      <span className="font-semibold">{g}</span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-500">Sport</label>
                <select
                  value={sport}
                  onChange={(e) => setSport(e.target.value)}
                  className="w-full bg-ntc-elevated border border-ntc-border rounded-2xl px-4 py-3 text-white min-h-[44px]"
                >
                  {['Wrestling', 'Football', 'Basketball', 'Track', 'Baseball', 'Soccer', 'General Strength'].map(
                    (s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-500">Strength targets</label>
                <div className="grid grid-cols-2 gap-2">
                  {GOAL_PRESETS.filter((p) => p.prLift).map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => toggleGoal(preset.id)}
                      className={`p-3 rounded-xl border text-left text-sm font-semibold min-h-[44px] ${
                        selectedGoals.includes(preset.id)
                          ? 'bg-volt-500/10 border-volt-500 text-white'
                          : 'bg-ntc-elevated border-ntc-border text-zinc-400'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div key="step-3" className="space-y-6 animate-step-in">
              <div className="text-center mb-4">
                <h2 className="text-2xl font-black text-white mb-2 tracking-tight">Equipment</h2>
                <p className="text-zinc-500 text-sm leading-relaxed max-w-xs mx-auto">
                  Select what you have — workouts adapt to your setup.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {EQUIPMENT_OPTIONS.map((eq) => (
                  <button
                    key={eq.id}
                    type="button"
                    onClick={() => toggleEquipment(eq.id)}
                    className={`p-3 rounded-xl border text-left min-h-[44px] ${
                      equipmentList.includes(eq.id)
                        ? 'bg-volt-500/10 border-volt-500 text-white'
                        : 'bg-ntc-elevated border-ntc-border text-zinc-400'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Dumbbell
                        size={16}
                        className={equipmentList.includes(eq.id) ? 'text-volt-500' : 'text-zinc-600'}
                      />
                      <span className="font-semibold text-sm">{eq.label}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <footer className="shrink-0 pt-4 pb-6">
          <button
            type="button"
            onClick={() => {
              if (step < 3) setStep(step + 1);
              else handleComplete();
            }}
            disabled={!canContinue}
            className="w-full min-h-[52px] py-4 bg-white hover:bg-zinc-100 disabled:bg-zinc-800 disabled:text-zinc-600 text-black font-bold text-base rounded-full flex items-center justify-center gap-2 transition cursor-pointer active:scale-[0.98] disabled:cursor-not-allowed"
          >
            {step < 3 ? 'Continue' : 'Get started'} <ArrowRight size={18} />
          </button>
        </footer>
      </div>
    </div>
  );
}
