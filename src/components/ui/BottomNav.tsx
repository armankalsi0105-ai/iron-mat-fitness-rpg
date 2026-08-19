import React from 'react';
import {
  Sparkles,
  Dumbbell,
  TrendingUp,
  Calendar,
  User,
  LucideIcon,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

export type TabId = 'home' | 'workout' | 'progress' | 'calendar' | 'profile';

interface BottomNavProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const tabs: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: 'home', label: 'Home', icon: Sparkles },
  { id: 'workout', label: 'Workout', icon: Dumbbell },
  { id: 'progress', label: 'Metrics', icon: TrendingUp },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'profile', label: 'Profile', icon: User },
];

export default function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const reduceMotion = useReducedMotion();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 px-4 pointer-events-none"
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom, 0px))' }}
      aria-label="Main navigation"
    >
      <div className="max-w-4xl mx-auto pointer-events-auto">
        <div className="glass-nav rounded-[1.6rem] px-1.5 py-1.5 flex items-center justify-around">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isSel = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                aria-current={isSel ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-0.5 flex-1 min-h-[56px] min-w-[44px] rounded-2xl transition-colors cursor-pointer ${
                  isSel ? 'text-amber-400' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {isSel && (
                  <motion.span
                    layoutId={reduceMotion ? undefined : 'nav-pill'}
                    className="absolute inset-1 rounded-2xl bg-amber-500/12 border border-amber-500/20"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <motion.span
                  className="relative z-10"
                  animate={isSel && !reduceMotion ? { scale: 1.12, y: -1 } : { scale: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                >
                  <Icon size={20} strokeWidth={isSel ? 2.5 : 1.9} />
                </motion.span>
                <span className="relative z-10 text-[10px] font-bold tracking-wide">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
