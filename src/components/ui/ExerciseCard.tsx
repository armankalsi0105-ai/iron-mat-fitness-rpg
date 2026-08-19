import React from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Check, ChevronDown, ChevronUp, Info } from 'lucide-react';
import { Exercise } from '../../types';
import PremiumCard from './PremiumCard';
import Button from './Button';
import ProgressRing from './ProgressRing';
import ExerciseVisualizer from '../ExerciseVisualizer';
import {
  formatExerciseSpec,
  formatRest,
  getCategoryLabel,
  getCategoryStyle,
} from '../../lib/exerciseUtils';

interface ExerciseCardProps {
  exercise: Exercise;
  setsDone: number;
  savedWeight: string;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onWeightChange: (value: string) => void;
  onSetToggle: (setIdx: number) => void;
  onOpenCues: () => void;
  isSetDone: (setIdx: number) => boolean;
}

function pulseComplete() {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    navigator.vibrate(12);
  }
}

export default function ExerciseCard({
  exercise,
  setsDone,
  savedWeight,
  isExpanded,
  onToggleExpand,
  onWeightChange,
  onSetToggle,
  onOpenCues,
  isSetDone,
}: ExerciseCardProps) {
  const reduceMotion = useReducedMotion();
  const specLabel = formatExerciseSpec(exercise);
  const progressPct =
    exercise.sets > 0 ? Math.round((setsDone / exercise.sets) * 100) : 0;
  const isComplete = setsDone >= exercise.sets;
  const categoryStyle = getCategoryStyle(exercise.category);

  return (
    <PremiumCard
      variant="elevated"
      padding="md"
      animate={false}
      className={`transition-[box-shadow,border-color] duration-300 ${
        isComplete ? 'border-emerald-500/30 shadow-[0_0_28px_rgba(52,211,153,0.12)]' : ''
      }`}
    >
      {/* Header */}
      <div className="flex items-start gap-3">
        <ProgressRing
          value={progressPct}
          size={44}
          strokeWidth={4}
          color={isComplete ? '#34d399' : '#f59e0b'}
          trackColor="rgba(255,255,255,0.06)"
          className="shrink-0"
        >
          <AnimatePresence mode="wait" initial={false}>
            {isComplete ? (
              <motion.span
                key="done"
                initial={reduceMotion ? false : { scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 520, damping: 22 }}
              >
                <Check size={16} className="text-emerald-400" strokeWidth={3} />
              </motion.span>
            ) : (
              <motion.span
                key="count"
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-[10px] font-bold text-white tabular-nums"
              >
                {setsDone}/{exercise.sets}
              </motion.span>
            )}
          </AnimatePresence>
        </ProgressRing>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${categoryStyle}`}
            >
              {getCategoryLabel(exercise.category)}
            </span>
          </div>
          <h3 className="text-card-title font-bold text-white leading-tight truncate">
            {exercise.name}
          </h3>
          <p className="text-body text-zinc-400 mt-0.5 tabular-nums">{specLabel}</p>
          {(exercise.restSec != null && exercise.restSec > 0) || (exercise.rir && exercise.rir !== '—') ? (
            <p className="text-[11px] text-zinc-500 mt-1">
              {exercise.restSec != null && exercise.restSec > 0 ? `Rest ${formatRest(exercise.restSec)}` : null}
              {exercise.restSec != null && exercise.restSec > 0 && exercise.rir && exercise.rir !== '—' ? ' · ' : null}
              {exercise.rir && exercise.rir !== '—' ? `RIR ${exercise.rir}` : null}
            </p>
          ) : null}
        </div>

        <motion.button
          type="button"
          onClick={onToggleExpand}
          whileTap={reduceMotion ? undefined : { scale: 0.9 }}
          className="touch-target shrink-0 p-2 rounded-xl text-zinc-500 hover:text-white hover:bg-white/[0.05] cursor-pointer"
          aria-expanded={isExpanded}
          aria-label={isExpanded ? 'Hide exercise details' : 'Show exercise details'}
        >
          {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </motion.button>
      </div>

      {/* Thin progress bar */}
      <div className="h-1 bg-black/40 rounded-full overflow-hidden mt-3">
        <motion.div
          className={`h-full rounded-full ${isComplete ? 'bg-emerald-500' : 'bg-gradient-to-r from-amber-500 to-orange-400'}`}
          initial={false}
          animate={{ width: `${progressPct}%` }}
          transition={{ type: 'spring', stiffness: 180, damping: 24 }}
        />
      </div>

      {/* Inline preview — always visible, compact */}
      <div className="mt-3">
        <ExerciseVisualizer
          exerciseName={exercise.name}
          targetSpecialization={exercise.category}
          variant="inline"
        />
      </div>

      {/* Weight + cues — always visible for fast logging */}
      <div className="flex gap-2 mt-3">
        <input
          type="number"
          inputMode="decimal"
          placeholder="lbs"
          value={savedWeight}
          onChange={(e) => onWeightChange(e.target.value)}
          className="flex-1 bg-black/40 border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-amber-400 font-semibold min-h-[48px] focus:outline-none focus:border-amber-500/50 tabular-nums"
          aria-label={`Weight for ${exercise.name}`}
        />
        <Button
          variant="secondary"
          size="md"
          className="min-h-[48px]"
          icon={<Info size={16} />}
          onClick={onOpenCues}
          aria-label={`Form cues for ${exercise.name}`}
        >
          Cues
        </Button>
      </div>

      {/* Set buttons — always visible, 1-tap logging */}
      <div
        className="grid gap-2 mt-3"
        style={{
          gridTemplateColumns: `repeat(${Math.min(exercise.sets, 6)}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: exercise.sets }).map((_, sIdx) => {
          const done = isSetDone(sIdx);
          return (
            <motion.button
              key={sIdx}
              type="button"
              whileHover={reduceMotion || done ? undefined : { y: -2, scale: 1.04 }}
              whileTap={reduceMotion ? undefined : { scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 520, damping: 22 }}
              onClick={() => {
                if (!done) pulseComplete();
                onSetToggle(sIdx);
              }}
              className={`min-h-[52px] rounded-2xl font-bold text-sm cursor-pointer border-2 touch-target ${
                done
                  ? 'bg-amber-500 border-amber-400 text-black shadow-[var(--shadow-glow)]'
                  : 'bg-zinc-900/80 border-white/[0.08] text-zinc-300 hover:border-amber-500/40'
              }`}
              aria-label={`Set ${sIdx + 1} ${done ? 'completed' : 'log set'}`}
            >
              <AnimatePresence mode="wait" initial={false}>
                {done ? (
                  <motion.span
                    key="check"
                    initial={reduceMotion ? false : { scale: 0.4, opacity: 0, rotate: -30 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 540, damping: 18 }}
                    className="flex items-center justify-center"
                  >
                    <Check size={22} strokeWidth={3} />
                  </motion.span>
                ) : (
                  <motion.span
                    key="label"
                    initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    S{sIdx + 1}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>

      {/* Full detail — optional expand */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 30 }}
            className="overflow-hidden"
          >
            <div className="mt-4 pt-4 border-t border-white/[0.06] space-y-3">
              {exercise.technique && (
                <div>
                  <p className="text-[10px] font-bold text-amber-500 uppercase tracking-wider mb-1">Technique</p>
                  <p className="text-[12px] text-zinc-400 leading-relaxed">{exercise.technique}</p>
                </div>
              )}
              {exercise.progression && (
                <div>
                  <p className="text-[10px] font-bold text-amber-500 uppercase tracking-wider mb-1">Progression</p>
                  <p className="text-[12px] text-zinc-400 leading-relaxed">{exercise.progression}</p>
                </div>
              )}
              <ExerciseVisualizer
                exerciseName={exercise.name}
                targetSpecialization={exercise.category}
                variant="detail"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </PremiumCard>
  );
}
