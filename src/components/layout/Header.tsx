'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Trophy, Menu, X } from 'lucide-react';

export function Header() {
  const t = useTranslations('common');
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '/play', label: 'Solo' },
    { href: '/versus', label: 'VS Battle' },
    { href: '/leaderboard', label: t('leaderboard') },
  ] as const;

  return (
    <header className="sticky top-0 z-50 border-b-2 border-black bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <Trophy className="h-8 w-8 text-orange-500" />
          <span className="text-2xl font-black tracking-tight">Better 82-0</span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map(link => (
            <Link key={link.href} href={link.href} className="text-sm font-medium text-[#6B7280] hover:text-[#1A1A1A] transition-colors">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3 md:hidden">
          <button onClick={() => setMobileOpen(!mobileOpen)} className="rounded-xl p-2 hover:bg-[#F5F0E6]">
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <nav className="border-t border-black/10 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map(link => (
              <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-[#F5F0E6]">
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
