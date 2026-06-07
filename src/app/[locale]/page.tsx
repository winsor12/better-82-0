import { setRequestLocale } from 'next-intl/server';
import { use } from 'react';

export default function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  setRequestLocale(locale);
  return (
    <div className="flex min-h-[80vh] items-center justify-center">
      <h1 className="text-4xl font-black">Better 82-0</h1>
    </div>
  );
}
