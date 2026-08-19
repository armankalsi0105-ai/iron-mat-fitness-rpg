import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface PremiumCardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'glass' | 'gradient' | 'elevated';
  padding?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  animate?: boolean;
}

const paddingMap = {
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

const variantMap = {
  default: 'bg-zinc-950/90 border border-white/[0.06] shadow-[var(--shadow-card)]',
  glass: 'glass-card',
  gradient: 'gradient-mesh-amber border border-white/[0.08] shadow-[var(--shadow-elevated)]',
  elevated: 'bg-[var(--color-surface-elevated)] border border-white/[0.08] shadow-[var(--shadow-elevated)]',
};

export default function PremiumCard({
  children,
  className = '',
  variant = 'default',
  padding = 'md',
  onClick,
  animate = true,
}: PremiumCardProps) {
  const reduceMotion = useReducedMotion();
  const base = `rounded-[var(--radius-lg)] overflow-hidden relative ${paddingMap[padding]} ${variantMap[variant]} ${className}`;
  const spring = { type: 'spring' as const, stiffness: 380, damping: 32, mass: 0.85 };

  if (onClick) {
    return (
      <motion.button
        type="button"
        onClick={onClick}
        className={`${base} text-left w-full cursor-pointer transition-colors hover:border-white/[0.12]`}
        whileHover={reduceMotion ? undefined : { y: -3, scale: 1.008 }}
        whileTap={reduceMotion ? undefined : { scale: 0.985 }}
        initial={animate && !reduceMotion ? { opacity: 0, y: 16, scale: 0.98 } : false}
        animate={animate ? { opacity: 1, y: 0, scale: 1 } : false}
        transition={spring}
      >
        {children}
      </motion.button>
    );
  }

  return (
    <motion.div
      className={base}
      initial={animate && !reduceMotion ? { opacity: 0, y: 16, scale: 0.98 } : false}
      animate={animate ? { opacity: 1, y: 0, scale: 1 } : false}
      whileHover={reduceMotion ? undefined : { y: -2 }}
      transition={spring}
    >
      {children}
    </motion.div>
  );
}
