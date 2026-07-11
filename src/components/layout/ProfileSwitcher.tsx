import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, Trash2 } from 'lucide-react';
import { useVault } from '../../contexts/VaultContext';
import { useUI } from '../../contexts/UIContext';

export default function ProfileSwitcher() {
  const { vault, activeProfile, setCurrentProfileId, createProfile, deleteProfile } = useVault();
  const { showManageProfiles, setShowManageProfiles, triggerToast } = useUI();
  const [newProfileName, setNewProfileName] = useState('');

  if (!showManageProfiles) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={{ opacity: 0, height: 0 }}
        className="mb-5 bg-ntc-elevated border border-ntc-border rounded-2xl overflow-hidden p-4"
      >
        <div className="flex justify-between items-center mb-4 pb-2 border-b border-ntc-border">
          <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
            <ShieldAlert size={14} className="text-zinc-400" /> Profiles
          </h4>
          <button
            onClick={() => setShowManageProfiles(false)}
            className="text-xs text-zinc-500 hover:text-white font-bold min-h-[44px] px-2"
          >
            Close
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          {vault.profiles.map((p) => (
            <div
              key={p.id}
              className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                p.id === activeProfile.id
                  ? 'bg-zinc-900 border-volt-500/40'
                  : 'bg-ntc border-ntc-border hover:border-zinc-700'
              }`}
            >
              <button
                type="button"
                className="flex items-center gap-3 flex-1 text-left min-h-[44px]"
                onClick={() => {
                  setCurrentProfileId(p.id);
                  triggerToast(`Switched to ${p.name}`);
                }}
              >
                <img
                  src={p.avatarUrl}
                  alt={`${p.name} avatar`}
                  className="h-8 w-8 rounded-full border border-zinc-800 object-cover"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <p className="text-sm font-bold text-white">{p.name}</p>
                  <p className="text-[10px] text-zinc-500 font-medium">
                    Streak {p.streak ?? 0} · {p.sport || 'Athlete'}
                  </p>
                </div>
              </button>
              {vault.profiles.length > 1 && (
                <button
                  onClick={() => {
                    if (!window.confirm(`Delete ${p.name}? All training data for this profile will be lost.`)) {
                      return;
                    }
                    deleteProfile(p.id);
                    triggerToast('Profile removed.');
                  }}
                  className="p-2.5 text-zinc-500 hover:text-rose-500 min-h-[44px] min-w-[44px] flex items-center justify-center"
                  aria-label={`Delete ${p.name}`}
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newProfileName.trim()) return;
            createProfile(newProfileName.trim());
            setNewProfileName('');
            triggerToast('New athlete profile added.');
          }}
          className="flex gap-2 border-t border-zinc-900 pt-4"
        >
          <input
            type="text"
            value={newProfileName}
            onChange={(e) => setNewProfileName(e.target.value)}
            placeholder="Athlete name"
            className="flex-1 bg-ntc border border-ntc-border rounded-xl px-3 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-volt-500/50 min-h-[44px]"
          />
          <button
            type="submit"
            className="px-4 py-2.5 bg-white text-black text-sm font-bold rounded-xl min-h-[44px]"
          >
            Add
          </button>
        </form>
      </motion.div>
    </AnimatePresence>
  );
}
