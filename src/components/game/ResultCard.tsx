'use client';

import { motion } from 'framer-motion';
import { Trophy, RotateCcw, Share2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { DraftedTeam } from '@/lib/game/scoring';
import { getResultTier } from '@/lib/game/engine';

interface ResultCardProps {
  team: DraftedTeam;
  onPlayAgain: () => void;
  onSaveToLeaderboard: (team: DraftedTeam) => void;
}

export function ResultCard({ team, onPlayAgain, onSaveToLeaderboard }: ResultCardProps) {
  const t = useTranslations('result');
  const tier = getResultTier(team.wins);

  const handleShare = async () => {
    const text = t('share_text', { wins: team.wins, losses: team.losses });
    if (navigator.share) {
      await navigator.share({ title: 'Better 82-0', text, url: window.location.origin });
    } else {
      await navigator.clipboard.writeText(text);
    }
  };

  onSaveToLeaderboard(team);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-lg px-4 py-12"
    >
      <div className="rounded-3xl border-2 border-black bg-white p-8 text-center shadow-xl">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.2 }}
          className="mb-6 inline-flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-orange-500/20 to-orange-600/20 ring-4 ring-orange-500/20"
        >
          <Trophy className="h-12 w-12 text-orange-500" />
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <div className="mb-2 text-6xl font-black">{team.wins}-{team.losses}</div>
          <div className="text-xl font-bold text-orange-500">{tier.emoji} {tier.tier.toUpperCase()}</div>
        </motion.div>

        <div className="mt-8 grid grid-cols-3 gap-4">
          {[
            { label: t('team_rating'), value: team.totalRating },
            { label: t('chemistry'), value: `${team.chemistryBonus}x` },
            { label: t('final_score'), value: team.finalScore },
          ].map(s => (
            <div key={s.label} className="rounded-xl bg-[#F5F0E6] p-3">
              <div className="text-lg font-bold">{s.value}</div>
              <div className="text-xs text-[#6B7280]">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="mt-8 space-y-2">
          {team.players.map((p, i) => (
            <div key={i} className="flex items-center justify-between rounded-lg bg-[#F5F0E6] px-4 py-2">
              <span className="font-medium">{p.name}</span>
              <span className="text-sm font-bold text-orange-500">{p.position}</span>
            </div>
          ))}
        </div>

        <div className="mt-8 flex gap-3">
          <button onClick={onPlayAgain} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-bold text-white hover:bg-orange-600">
            <RotateCcw className="h-4 w-4" /> {t('play_again')}
          </button>
          <button onClick={handleShare} className="flex items-center justify-center gap-2 rounded-xl border-2 border-black px-4 py-3 font-medium hover:bg-[#F5F0E6]">
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
