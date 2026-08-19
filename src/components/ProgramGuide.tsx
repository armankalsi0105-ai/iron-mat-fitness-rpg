import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Moon, Droplets, Shield } from 'lucide-react';
import { PROGRAM_GUIDE } from '../data';
import { getMesocycleWeek } from '../schedule';
import PremiumCard from './ui/PremiumCard';
import SectionHeader from './ui/SectionHeader';

interface ProgramGuideProps {
  compact?: boolean;
}

export default function ProgramGuide({ compact = false }: ProgramGuideProps) {
  const week = getMesocycleWeek();
  const weekPlan = PROGRAM_GUIDE.weeks[week - 1];
  const [open, setOpen] = useState(!compact);

  return (
    <PremiumCard variant="default" padding="md" animate={false}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-3 text-left cursor-pointer touch-target"
      >
        <SectionHeader
          title="Program notes"
          subtitle={`Week ${week} · ${weekPlan.title} · ~${PROGRAM_GUIDE.name}`}
          icon={Shield}
          className="mb-0 text-left"
        />
        {open ? <ChevronUp size={20} className="text-zinc-500 shrink-0" /> : <ChevronDown size={20} className="text-zinc-500 shrink-0" />}
      </button>

      {open && (
        <div className="mt-4 pt-4 border-t border-white/[0.06] space-y-4">
          <p className="text-[12px] text-zinc-400 leading-relaxed">{weekPlan.detail}</p>

          <div>
            <p className="text-[10px] font-bold text-amber-500 uppercase tracking-wider mb-2">4-week block</p>
            <ol className="space-y-2">
              {PROGRAM_GUIDE.weeks.map((w) => (
                <li
                  key={w.week}
                  className={`rounded-xl border p-3 ${
                    w.week === week
                      ? 'border-amber-500/40 bg-amber-500/10'
                      : 'border-white/[0.06] bg-black/20'
                  }`}
                >
                  <p className="text-[12px] font-bold text-white">
                    Week {w.week} — {w.title}
                  </p>
                  <p className="text-[11px] text-zinc-500 mt-0.5 leading-relaxed">{w.detail}</p>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <p className="text-[10px] font-bold text-amber-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Moon size={12} /> Recovery
            </p>
            <ul className="space-y-1.5 text-[12px] text-zinc-400 leading-relaxed">
              <li><span className="text-zinc-200 font-semibold">Sleep:</span> {PROGRAM_GUIDE.recovery.sleep}</li>
              <li><span className="text-zinc-200 font-semibold">Water:</span> {PROGRAM_GUIDE.recovery.hydration}</li>
              <li><span className="text-zinc-200 font-semibold">Friday:</span> {PROGRAM_GUIDE.recovery.restDays}</li>
              <li><span className="text-zinc-200 font-semibold">Soreness:</span> {PROGRAM_GUIDE.recovery.soreness}</li>
              <li><span className="text-zinc-200 font-semibold">Fatigue:</span> {PROGRAM_GUIDE.recovery.fatigue}</li>
              <li><span className="text-zinc-200 font-semibold">Missed week:</span> {PROGRAM_GUIDE.recovery.missedWeek}</li>
            </ul>
          </div>

          <div>
            <p className="text-[10px] font-bold text-amber-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Droplets size={12} /> Wrestling week
            </p>
            <ul className="space-y-1.5 text-[12px] text-zinc-400 leading-relaxed">
              <li>{PROGRAM_GUIDE.wrestling.hardPractice}</li>
              <li>{PROGRAM_GUIDE.wrestling.inSeason}</li>
              <li>{PROGRAM_GUIDE.wrestling.sameDay}</li>
              <li>{PROGRAM_GUIDE.wrestling.notConditioning}</li>
            </ul>
          </div>

          <p className="text-[11px] text-zinc-500 leading-relaxed">
            Overload: {PROGRAM_GUIDE.overload}
          </p>
          <p className="text-[10px] text-zinc-600">{PROGRAM_GUIDE.equipment}</p>
        </div>
      )}
    </PremiumCard>
  );
}
