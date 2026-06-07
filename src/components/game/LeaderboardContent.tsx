'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import type { DraftedTeam } from '@/lib/game/scoring';
import { Trophy, Trash2 } from 'lucide-react';

export function LeaderboardContent() {
  const t = useTranslations('leaderboard');
  const [teams, setTeams] = useState<DraftedTeam[]>([]);

  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.getItem('better-82-0-leaderboard') || '[]');
      setTeams(data);
    } catch { /* ignore */ }
  }, []);

  const handleClear = () => {
    if (confirm('Clear all leaderboard data?')) {
      localStorage.removeItem('better-82-0-leaderboard');
      setTeams([]);
    }
  };

  if (teams.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <Trophy className="mx-auto h-16 w-16 text-orange-500/30" />
        <p className="mt-4 text-lg text-[#6B7280]">{t('no_results')}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black">{t('title')}</h1>
          <p className="text-[#6B7280]">{t('subtitle')}</p>
        </div>
        <button onClick={handleClear} className="rounded-xl border-2 border-black px-4 py-2 text-sm font-medium hover:bg-red-50 hover:border-red-500 hover:text-red-500">
          <Trash2 className="mr-1 inline h-4 w-4" /> {t('clear')}
        </button>
      </div>

      <div className="rounded-2xl border-2 border-black bg-white shadow-lg overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-black bg-[#1A2332] text-white">
              <th className="px-4 py-3 text-left text-sm font-bold">#</th>
              <th className="px-4 py-3 text-left text-sm font-bold">{t('record')}</th>
              <th className="px-4 py-3 text-left text-sm font-bold">{t('team')}</th>
              <th className="px-4 py-3 text-right text-sm font-bold">{t('rating')}</th>
            </tr>
          </thead>
          <tbody>
            {teams.map((team, i) => (
              <tr key={team.id} className="border-b border-black/10 hover:bg-orange-50/50 transition-colors">
                <td className="px-4 py-3 font-bold">{i + 1}</td>
                <td className="px-4 py-3">
                  <span className="font-black text-lg">{team.wins}<span className="text-[#6B7280]">-{team.losses}</span></span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    {team.players.slice(0, 3).map((p, j) => (
                      <span key={j} className="rounded bg-orange-500/10 px-1.5 py-0.5 text-xs font-medium text-orange-600">
                        {p.position}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3 text-right font-bold">{team.finalScore}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
