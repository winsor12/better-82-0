'use client';

import { motion, AnimatePresence } from 'framer-motion';
import type { Player } from '@/lib/game/scoring';
import { User, Plus } from 'lucide-react';

interface RosterBoardProps {
  players: Player[];
  maxSlots?: number;
  title?: string;
  accentColor?: 'orange' | 'blue';
}

const FORMATION = [
  ['C', 'PF'],
  ['SF', 'SG'],
  ['PG'],
];

export function RosterBoard({ players, maxSlots = 5, title = 'Your Roster', accentColor = 'orange' }: RosterBoardProps) {
  const filledPositions = new Set(players.map(p => p.position));
  const accent = accentColor === 'orange'
    ? { text: 'text-orange-400', ring: 'ring-orange-500/40', grad: 'from-orange-500/20 to-orange-600/20' }
    : { text: 'text-blue-400', ring: 'ring-blue-500/40', grad: 'from-blue-500/20 to-blue-600/20' };

  return (
    <div className="rounded-2xl border-2 border-black bg-[#1A2332] p-6 shadow-lg">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold text-white">{title}</h3>
        <div className="flex gap-1.5">
          {['PG','SG','SF','PF','C'].map(pos => (
            <span key={pos} className={`rounded px-1.5 py-0.5 text-xs font-bold transition-colors ${
              filledPositions.has(pos as Player['position']) ? `${accent.text} bg-white/10` : 'text-white/30 bg-white/5'
            }`}>{pos}</span>
          ))}
        </div>
      </div>

      <div className="flex flex-col items-center gap-4">
        {FORMATION.map((row, ri) => (
          <div key={ri} className="flex gap-6">
            {row.map(pos => {
              const player = players.find(p => p.position === pos);
              return (
                <AnimatePresence key={pos} mode="popLayout">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                    className="flex flex-col items-center"
                  >
                    {player ? (
                      <div className="flex flex-col items-center gap-1.5">
                        <div className={`flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br ${accent.grad} ring-2 ${accent.ring}`}>
                          <User className="h-8 w-8 text-white/60" />
                        </div>
                        <span className="max-w-[80px] truncate text-center text-xs font-semibold text-white">{player.name}</span>
                        <span className={`rounded ${accent.text} bg-white/10 px-1.5 py-0.5 text-[10px] font-medium`}>{player.position}</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-1.5">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-white/20">
                          <Plus className="h-6 w-6 text-white/20" />
                        </div>
                        <span className="text-xs text-white/30">{pos}</span>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
