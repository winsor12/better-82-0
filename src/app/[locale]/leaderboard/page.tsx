import { setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import { LeaderboardContent } from '@/components/game/LeaderboardContent';

export default function LeaderboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = use(params);
  setRequestLocale(locale);
  return <LeaderboardContent />;
}
