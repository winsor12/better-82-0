import { setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import { ModeSelect } from '@/components/game/ModeSelect';

export default function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = use(params);
  setRequestLocale(locale);
  return <ModeSelect />;
}
