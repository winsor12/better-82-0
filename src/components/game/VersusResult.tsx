'use client';

import { motion } from 'framer-motion';
import { Trophy, RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { DraftedTeam } from '@/lib/game/scoring';

interface VersusResultProps {
  p1Team: DraftedTeam;
  p2Team: DraftedTeam;
  winner: 1 | 2 | 'tie';
  onPlayAgain: () => void;
}

export function VersusResult({ p1Team, p2Team, winner, onPlayAgain }: VersusResultProps) {
  const t = useTranslations('versus');
  const rt = useTranslations('result');

  const winnerName = winner === 1 ? 'Player 1' : winner === 2 ? 'Player 2' : 'Tie';

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mx-auto max-w-3xl px-4 py-12">
      <div className="text-center mb-8">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }} className="inline-block">
          <Trophy className="h-16 w-16 text-orange-500 mx-auto mb-4" />
        </motion.div>
        <h2 className="text-4xl font-black">
          {winner === 'tie' ? t('mode_select_title') : t('winner', { player: winnerName })}
        </h2>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <TeamResultCard team={p1Team} label="Player 1" isWinner={winner === 1} accent="orange" />
        <TeamResultCard team={p2Team} label="Player 2" isWinner={winner === 2} accent="blue" />
      </div>

      <div className="mt-8 text-center">
        <button onClick={onPlayAgain} className="rounded-xl bg-orange-500 px-8 py-3 font-bold text-white hover:bg-orange-600">
          <RotateCcw className="mr-2 inline h-4 w-4" /> {rt('play_again')}
        </button>
      </div>
    </motion.div>
  );
}

function TeamResultCard({ team, label, isWinner, accent }: { team: DraftedTeam; label: string; isWinner: boolean; accent: 'orange' | 'blue' }) {
  const borderColor = accent === 'orange' ? 'border-orange-500' : 'border-blue-500';
  const textColor = accent === 'orange' ? 'text-orange-500' : 'text-blue-500';
  const ringColor = accent === 'orange' ? 'ring-orange-500/30' : 'ring-blue-500/30';

  return (
    <div className={`rounded-2xl border-2 ${isWinner ? borderColor : 'border-black'} bg-white p-6 shadow-lg ${isWinner ? `ring-2 ${ringColor}` : ''}`}>
      <div className="text-center mb-4">
        <div className="text-lg font-bold">{label}</div>
        <div className={`text-5xl font-black ${textColor}`}>{team.wins}-{team.losses}</div>
        <div className="text-sm text-[#6B7280]">Score: {team.finalScore}</div>
      </div>
      <div className="space-y-1.5">
        {team.players.map((p, i) => (
          <div key={i} className="flex items-center justify-between rounded-lg bg-[#F5F0E6] px-3 py-1.5 text-sm">
            <span className="font-medium">{p.name}</span>
            <span className={`font-bold ${textColor}`}>{p.position}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
