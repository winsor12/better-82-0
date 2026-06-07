'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import type { SpinResult } from '@/lib/game/scoring';

interface SpinDisplayProps {
  spin: SpinResult | null;
  isSpinning: boolean;
}

export function SpinDisplay({ spin, isSpinning }: SpinDisplayProps) {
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
      className="flex items-center justify-center gap-4"
    >
      <div className="rounded-xl border-2 border-black bg-orange-500 px-6 py-3 text-center">
        <div className="text-lg font-black text-white">{spin.franchise.franchise}</div>
      </div>
      <div className="rounded-xl border-2 border-black bg-blue-600 px-6 py-3 text-center">
        <div className="text-lg font-black text-white">{t('era_label', { decade: spin.era.decade })}</div>
      </div>
    </motion.div>
  );
}
