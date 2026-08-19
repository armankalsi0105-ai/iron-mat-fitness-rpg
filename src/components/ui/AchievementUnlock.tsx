import React from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Award, Sparkles } from 'lucide-react';
import Button from './Button';

interface AchievementUnlockProps {
  isOpen: boolean;
  name: string;
  description: string;
  badgeColor?: string;
  onClose: () => void;
}

export default function AchievementUnlock({
  isOpen,
  name,
  description,
  badgeColor = 'from-amber-500 to-orange-500',
  onClose,
}: AchievementUnlockProps) {
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[60]"
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="achievement-title"
            initial={{ opacity: 0, y: 56, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ type: 'spring', damping: 18, stiffness: 320 }}
            className="fixed inset-x-4 bottom-28 sm:left-1/2 sm:-translate-x-1/2 sm:w-[min(92vw,420px)] z-[70] glass-card rounded-[var(--radius-xl)] p-6 overflow-hidden"
          >
            {!reduceMotion && (
              <motion.div
                className="absolute -top-10 right-8 w-28 h-28 rounded-full bg-amber-500/20 blur-3xl pointer-events-none"
                animate={{ opacity: [0.35, 0.7, 0.35], scale: [1, 1.15, 1] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              />
            )}
            <div className="flex items-start gap-4 relative">
              <motion.div
                initial={{ rotate: -18, scale: 0.4 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ delay: 0.08, type: 'spring', stiffness: 480, damping: 14 }}
                className={`p-4 rounded-2xl bg-gradient-to-br ${badgeColor} shrink-0 shadow-[var(--shadow-glow)]`}
              >
                <Award size={28} className="text-black" />
              </motion.div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-bold text-amber-500 uppercase tracking-widest flex items-center gap-1">
                  <Sparkles size={12} /> Achievement Unlocked
                </p>
                <h2
                  id="achievement-title"
                  className="font-bold text-white mt-1"
                  style={{ fontSize: 'var(--text-card-title)' }}
                >
                  {name}
                </h2>
                <p className="text-[var(--text-body)] text-zinc-400 mt-1">{description}</p>
                <p className="text-[11px] font-bold text-amber-400 mt-2">+100 XP earned</p>
              </div>
            </div>
            <Button fullWidth className="mt-5" onClick={onClose}>
              Keep Grinding
            </Button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
