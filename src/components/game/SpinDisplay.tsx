'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import type { SpinResult } from '@/lib/game/scoring';
import { RefreshCw } from 'lucide-react';

interface SpinDisplayProps {
  spin: SpinResult | null;
  isSpinning: boolean;
  teamRerolled?: boolean;
  eraRerolled?: boolean;
  onRerollTeam?: () => void;
  onRerollEra?: () => void;
  showReroll?: boolean;
}

export function SpinDisplay({ spin, isSpinning, teamRerolled, eraRerolled, onRerollTeam, onRerollEra, showReroll = true }: SpinDisplayProps) {
  const t = useTranslations('game');

  if (isSpinning) {
    return (
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 0.8, ease: 'linear', repeat: Infinity }}
        className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-dashed border-orange-500/40"
      >
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 0.4, repeat: Infinity }}
          className="text-4xl"
        >
          🏀
        </motion.div>
      </motion.div>
    );
  }

  if (!spin) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-3"
    >
      <div className="flex items-center justify-center gap-4">
        <div className="flex flex-col items-center gap-1.5">
          <div className="rounded-xl border-2 border-black bg-orange-500 px-6 py-3 text-center">
            <div className="text-lg font-black text-white">{spin.franchise.franchise}</div>
          </div>
          {showReroll && onRerollTeam && (
            <motion.button
              onClick={teamRerolled ? undefined : onRerollTeam}
              disabled={teamRerolled}
              whileHover={teamRerolled ? {} : { scale: 1.05 }}
              whileTap={teamRerolled ? {} : { scale: 0.95 }}
              className={`flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                teamRerolled
                  ? 'cursor-not-allowed border border-gray-300 bg-gray-100 text-gray-400'
                  : 'border border-orange-500/50 bg-orange-50 text-orange-600 hover:bg-orange-100'
              }`}
            >
              <RefreshCw className="h-3 w-3" />
              {t('reroll_team')}
            </motion.button>
          )}
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <div className="rounded-xl border-2 border-black bg-blue-600 px-6 py-3 text-center">
            <div className="text-lg font-black text-white">{t('era_label', { decade: spin.era.decade })}</div>
          </div>
          {showReroll && onRerollEra && (
            <motion.button
              onClick={eraRerolled ? undefined : onRerollEra}
              disabled={eraRerolled}
              whileHover={eraRerolled ? {} : { scale: 1.05 }}
              whileTap={eraRerolled ? {} : { scale: 0.95 }}
              className={`flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                eraRerolled
                  ? 'cursor-not-allowed border border-gray-300 bg-gray-100 text-gray-400'
                  : 'border border-blue-500/50 bg-blue-50 text-blue-600 hover:bg-blue-100'
              }`}
            >
              <RefreshCw className="h-3 w-3" />
              {t('reroll_era')}
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
