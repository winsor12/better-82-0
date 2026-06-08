'use client';

import { motion } from 'framer-motion';
import type { Player } from '@/lib/game/scoring';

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
    : player.rating >= 80 ? 'text-green-400 bg-green-500/20 border border-green-500/30'
    : 'text-amber-600 bg-amber-500/20 border border-amber-500/30';

  return (
    <motion.button
      onClick={() => !disabled && onSelect(player)}
      whileHover={disabled ? {} : { backgroundColor: '#FFF7ED' }}
      whileTap={disabled ? {} : { opacity: 0.8 }}
      className={`relative w-full h-16 overflow-hidden rounded-2xl border-2 bg-white text-left transition-all ${
        highlight
          ? 'border-orange-500 ring-2 ring-orange-500/50 shadow-lg'
          : 'border-black hover:border-orange-500/50 hover:shadow-md'
      } ${disabled ? 'cursor-not-allowed opacity-40' : ''}`}
    >
      <div className="flex h-full items-center gap-3 px-4">
        <h3 className="min-w-0 shrink text-lg font-bold text-[#1A1A1A]">{player.name}</h3>
        <div className="flex shrink-0 items-center gap-2">
          <span className={`rounded-full px-2 py-0.5 text-xs font-bold text-white ${posColors[player.position] || 'bg-gray-600'}`}>
            {player.position}
          </span>
          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${ratingTier}`}>
            {player.rating}
          </span>
        </div>
      </div>
    </motion.button>
  );
}
