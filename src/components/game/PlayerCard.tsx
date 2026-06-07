'use client';

import { motion } from 'framer-motion';
import type { Player } from '@/lib/game/scoring';
import { User } from 'lucide-react';

interface PlayerCardProps {
  player: Player;
  onSelect: (player: Player) => void;
  disabled?: boolean;
  highlight?: boolean;
}

export function PlayerCard({ player, onSelect, disabled, highlight }: PlayerCardProps) {
  const posColors: Record<string, string> = {
    PG: 'bg-blue-600',
    SG: 'bg-red-600',
    SF: 'bg-green-600',
    PF: 'bg-purple-600',
    C: 'bg-orange-600',
  };

  const ratingTier =
    player.rating >= 95 ? 'text-cyan-300 bg-cyan-500/20 border border-cyan-500/30'
    : player.rating >= 90 ? 'text-yellow-300 bg-yellow-500/20 border border-yellow-500/30'
    : player.rating >= 85 ? 'text-gray-300 bg-gray-500/20 border border-gray-500/30'
    : 'text-amber-600 bg-amber-500/20 border border-amber-500/30';

  return (
    <motion.button
      onClick={() => !disabled && onSelect(player)}
      whileHover={disabled ? {} : { scale: 1.03 }}
      whileTap={disabled ? {} : { scale: 0.98 }}
      className={`relative w-full overflow-hidden rounded-2xl border-2 bg-white text-left transition-all ${
        highlight
          ? 'border-orange-500 ring-2 ring-orange-500/50 shadow-lg'
          : 'border-black hover:border-orange-500/50 hover:shadow-md'
      } ${disabled ? 'cursor-not-allowed opacity-40' : ''}`}
    >
      <div className="flex items-center gap-3 px-4 pt-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#1A2332]">
          <User className="h-6 w-6 text-white/60" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-bold text-[#1A1A1A]">{player.name}</h3>
          <div className="flex items-center gap-2">
            <span className={`rounded-full px-2 py-0.5 text-xs font-bold text-white ${posColors[player.position] || 'bg-gray-600'}`}>
              {player.position}
            </span>
            <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${ratingTier}`}>
              {player.rating} OVR
            </span>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-5 gap-1 border-t border-black/10 px-4 py-3 mt-3">
        {[
          { label: 'PPG', value: player.ppg },
          { label: 'RPG', value: player.rpg },
          { label: 'APG', value: player.apg },
          { label: 'SPG', value: player.spg },
          { label: 'BPG', value: player.bpg },
        ].map(s => (
          <div key={s.label} className="text-center">
            <div className="text-xs text-[#6B7280]">{s.label}</div>
            <div className="text-sm font-semibold">{s.value}</div>
          </div>
        ))}
      </div>
    </motion.button>
  );
}
