import React from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Trophy, X } from 'lucide-react';
import Button from './Button';

interface CelebrationModalProps {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  message?: string;
  onClose: () => void;
  primaryAction?: { label: string; onClick: () => void };
}

const PARTICLES = [
  { x: -90, y: -70, rotate: -40, color: '#f59e0b', delay: 0.05 },
  { x: 80, y: -85, rotate: 50, color: '#fb923c', delay: 0.08 },
  { x: -50, y: -110, rotate: -20, color: '#fbbf24', delay: 0.12 },
  { x: 40, y: -100, rotate: 25, color: '#34d399', delay: 0.1 },
  { x: -110, y: -30, rotate: -70, color: '#f97316', delay: 0.14 },
  { x: 105, y: -20, rotate: 80, color: '#f59e0b', delay: 0.16 },
  { x: -70, y: 40, rotate: 30, color: '#fbbf24', delay: 0.18 },
  { x: 75, y: 50, rotate: -35, color: '#fb7185', delay: 0.2 },
  { x: 0, y: -120, rotate: 12, color: '#fde68a', delay: 0.07 },
  { x: -30, y: 70, rotate: 55, color: '#a78bfa', delay: 0.22 },
];

export default function CelebrationModal({
  isOpen,
  title,
  subtitle,
  message,
  onClose,
  primaryAction,
}: CelebrationModalProps) {
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-md z-[60]"
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="celebration-title"
            initial={{ opacity: 0, scale: 0.86, y: 28 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', damping: 20, stiffness: 340 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[70] w-[min(92vw,400px)] glass-card rounded-[var(--radius-xl)] p-6 text-center overflow-visible"
          >
            {!reduceMotion &&
              PARTICLES.map((p, i) => (
                <motion.span
                  key={i}
                  className="absolute left-1/2 top-16 h-2 w-2 rounded-full pointer-events-none"
                  style={{ background: p.color }}
                  initial={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                  animate={{ opacity: 0, x: p.x, y: p.y, rotate: p.rotate, scale: 0.4 }}
                  transition={{ duration: 0.9, delay: p.delay, ease: [0.16, 1, 0.3, 1] }}
                />
              ))}

            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 touch-target p-2 text-zinc-500 hover:text-white rounded-lg"
              aria-label="Close celebration"
            >
              <X size={18} />
            </button>

            <motion.div
              initial={{ scale: 0, rotate: -18 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.08, type: 'spring', stiffness: 460, damping: 16 }}
              className="mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mb-4 shadow-[var(--shadow-glow)]"
            >
              <Trophy size={28} className="text-black" />
            </motion.div>

            <p className="text-[10px] font-bold text-amber-500 uppercase tracking-widest mb-1">
              {subtitle || 'Session Complete'}
            </p>
            <h2
              id="celebration-title"
              className="font-bold text-white mb-2"
              style={{ fontSize: 'var(--text-section)' }}
            >
              {title}
            </h2>
            {message && (
              <p className="text-[var(--text-body)] text-zinc-400 mb-6">{message}</p>
            )}

            <div className="flex flex-col gap-2">
              {primaryAction && (
                <Button fullWidth onClick={primaryAction.onClick}>
                  {primaryAction.label}
                </Button>
              )}
              <Button variant="secondary" fullWidth onClick={onClose}>
                Continue
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
