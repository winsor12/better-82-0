import { setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import { VersusGame } from '@/components/game/VersusGame';

export default function VersusPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = use(params);
  setRequestLocale(locale);
  return <VersusGame />;
}
