'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

export function ModeSelect() {
  const t = useTranslations('home');

  return (
    <section className="relative flex min-h-[80vh] flex-col items-center justify-center px-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(255,107,0,0.08),transparent_70%)]" />
      <div className="relative z-10 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 text-5xl font-black tracking-tight sm:text-7xl"
        >
          <span className="bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent">
            {t('hero_title')}
          </span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mx-auto mb-12 max-w-xl text-lg text-[#6B7280]"
        >
          {t('hero_subtitle')}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col items-center gap-6 sm:flex-row sm:justify-center"
        >
          <Link href="/play">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-64 rounded-2xl border-2 border-black bg-orange-500 p-8 text-white shadow-lg transition-shadow hover:shadow-orange-500/40"
            >
              <div className="mb-3 text-4xl">🏀</div>
              <h3 className="text-2xl font-black">{t('solo_card_title')}</h3>
              <p className="mt-2 text-sm opacity-80">{t('solo_card_desc')}</p>
            </motion.div>
          </Link>

          <Link href="/versus">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-64 rounded-2xl border-2 border-black bg-blue-600 p-8 text-white shadow-lg transition-shadow hover:shadow-blue-500/40"
            >
              <div className="mb-3 text-4xl">⚔️</div>
              <h3 className="text-2xl font-black">{t('versus_card_title')}</h3>
              <p className="mt-2 text-sm opacity-80">{t('versus_card_desc')}</p>
            </motion.div>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
