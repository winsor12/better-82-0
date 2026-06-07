# Better 82-0 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a basketball team-building game with Solo, Local PK, and VS AI modes, deployed on Cloudflare Pages.

**Architecture:** Next.js 16 App Router with `[locale]` i18n routing. Game logic is pure TypeScript (no React dependency). UI uses Tailwind + shadcn + framer-motion. State managed via `useReducer` in client components. Cloudflare deployment via `@opennextjs/cloudflare`.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn, framer-motion, lucide-react, next-intl, @opennextjs/cloudflare

**Source Reference:** Existing project at `E:\Projects\6月\82-0\` — copy game logic and data files, rewrite UI for new design.

---

## Phase 1: Project Scaffolding

### Task 1: Initialize Next.js Project

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `src/app/globals.css`
- Create: `middleware.ts`

**Step 1: Initialize project with pnpm**

```bash
cd "E:/Projects/6月/better 82-0"
pnpm init
```

**Step 2: Install dependencies**

```bash
pnpm add next@16 react@19 react-dom@19 next-intl@4 framer-motion lucide-react class-variance-authority clsx tailwind-merge tw-animate-css @base-ui/react shadcn open-next
pnpm add -D @opennextjs/cloudflare @tailwindcss/postcss @types/node @types/react @types/react-dom typescript wrangler tailwindcss eslint eslint-config-next tsx cheerio
```

**Step 3: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

**Step 4: Create `next.config.ts`**

```typescript
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
};

export default withNextIntl(nextConfig);
```

**Step 5: Create `postcss.config.mjs`**

```javascript
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
```

**Step 6: Create `middleware.ts`**

```typescript
import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig({});
```

**Step 7: Create `wrangler.jsonc`**

```jsonc
{
  "$schema": "./node_modules/wrangler/config-schema.json",
  "main": ".open-next/worker.js",
  "name": "better-82-0",
  "compatibility_date": "2026-06-07",
  "compatibility_flags": ["nodejs_compat"],
  "assets": {
    "directory": ".open-next/assets",
    "binding": "ASSETS"
  }
}
```

**Step 8: Update `package.json` scripts**

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "build:cf": "opennextjs-cloudflare build",
    "start": "next start",
    "lint": "eslint",
    "preview": "opennextjs-cloudflare build && opennextjs-cloudflare preview",
    "deploy": "opennextjs-cloudflare build && opennextjs-cloudflare deploy",
    "cf-typegen": "wrangler types --env-interface CloudflareEnv cloudflare-env.d.ts"
  }
}
```

**Step 9: Verify dev server starts**

Run: `pnpm dev`
Expected: Next.js dev server starts on localhost:3000

**Step 10: Commit**

```bash
git init
git add -A
git commit -m "chore: initialize Next.js 16 project with Cloudflare config"
```

---

### Task 2: Create App Shell and Global Styles

**Files:**
- Create: `src/app/globals.css`
- Create: `src/app/layout.tsx`
- Create: `src/app/[locale]/layout.tsx`
- Create: `src/app/[locale]/page.tsx`
- Create: `src/app/page.tsx`
- Create: `src/lib/i18n/routing.ts`
- Create: `src/lib/i18n/request.ts`
- Create: `src/lib/utils.ts`
- Create: `src/messages/en.json`

**Step 1: Create `src/lib/utils.ts`**

```typescript
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

**Step 2: Create `src/lib/i18n/routing.ts`**

```typescript
import { defineRouting } from 'next-intl/routing';
import { createNavigation } from 'next-intl/navigation';

export const routing = defineRouting({
  locales: ['en'],
  defaultLocale: 'en',
  localePrefix: 'as-needed'
});

export const { Link, redirect, usePathname, useRouter } = createNavigation(routing);
```

**Step 3: Create `src/lib/i18n/request.ts`**

```typescript
import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;
  if (!locale || !routing.locales.includes(locale as any)) {
    locale = routing.defaultLocale;
  }
  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default
  };
});
```

**Step 4: Create `src/app/globals.css`**

Copy from existing project `E:\Projects\6月\82-0\src\app\globals.css` exactly. Contains Tailwind v4 imports, theme variables for light/dark mode, shadcn CSS variables.

**Step 5: Create `src/app/layout.tsx`**

```typescript
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
```

**Step 6: Create `src/app/page.tsx`**

```typescript
import { redirect } from 'next/navigation';

export default function RootPage() {
  redirect('/en');
}
```

**Step 7: Create `src/app/[locale]/layout.tsx`**

```typescript
import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { routing } from '@/lib/i18n/routing';
import '../globals.css';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  title: 'Better 82-0 | NBA Team Builder & Battle',
  description: 'Build your NBA all-time team and battle head-to-head. Solo, Local PK, or VS AI modes.',
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const messages = (await import(`../../messages/${locale}.json`)).default;

  return (
    <html lang={locale}>
      <body className="min-h-screen bg-[#F5F0E6] text-[#1A1A1A] antialiased">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <div className="flex min-h-screen flex-col">
            <main className="flex-1">{children}</main>
          </div>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
```

**Step 8: Create `src/messages/en.json`** (minimal placeholder)

```json
{
  "common": {
    "title": "Better 82-0 | NBA Team Builder & Battle",
    "description": "Build your NBA all-time team and battle head-to-head.",
    "playNow": "Play Now",
    "leaderboard": "Leaderboard"
  },
  "home": {
    "hero_title": "Can You Go 82-0?",
    "hero_subtitle": "Draft NBA legends and battle head-to-head. Solo mode or challenge a friend.",
    "solo_card_title": "Solo Mode",
    "solo_card_desc": "Build your dream team and simulate an 82-game season.",
    "versus_card_title": "VS Battle",
    "versus_card_desc": "Draft head-to-head against a friend or AI opponent.",
    "how_to_play": "How to Play"
  },
  "game": {
    "spin_button": "Spin!",
    "spinning": "Spinning...",
    "select_player": "Select Your Player",
    "pick_player": "Pick",
    "current_roster": "Your Roster",
    "spin_count": "Spin {current} of {total}",
    "era_label": "Era: {decade}s",
    "team_label": "Team: {team}",
    "round_label": "Round {current} of {total}",
    "player_turn": "{player}'s Turn",
    "p1_name": "Player 1",
    "p2_name": "Player 2",
    "ai_name": "CPU",
    "local_pk": "Local PK",
    "vs_ai": "VS AI",
    "mode_select": "Choose Battle Mode"
  },
  "result": {
    "title": "Season Results",
    "record": "Final Record: {wins}-{losses}",
    "perfect": "PERFECT SEASON!",
    "legendary": "Legendary Season!",
    "great": "Great Season!",
    "good": "Solid Team!",
    "decent": "Decent Season",
    "rough": "Rough Season",
    "team_rating": "Team Rating",
    "chemistry": "Chemistry",
    "final_score": "Final Score",
    "play_again": "Play Again",
    "share_button": "Share Results",
    "share_text": "I went {wins}-{losses} on Better 82-0! Can you beat my team?"
  },
  "versus": {
    "title": "VS Battle",
    "winner": "{player} Wins!",
    "p1_record": "P1 Record: {wins}-{losses}",
    "p2_record": "P2 Record: {wins}-{losses}",
    "tiebreaker": "Tiebreak: Higher team score wins",
    "draft_complete": "Draft Complete! Simulating...",
    "mode_select_title": "Choose Your Battle"
  },
  "leaderboard": {
    "title": "Leaderboard",
    "subtitle": "Top teams built by players",
    "rank": "Rank",
    "record": "Record",
    "team": "Team",
    "rating": "Rating",
    "date": "Date",
    "no_results": "No results yet. Be the first to play!",
    "clear": "Clear All"
  }
}
```

**Step 9: Create `src/app/[locale]/page.tsx`** (placeholder homepage)

```typescript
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
```

**Step 10: Verify app runs**

Run: `pnpm dev`
Expected: App loads at localhost:3000, shows "Better 82-0" heading

**Step 11: Commit**

```bash
git add -A
git commit -m "feat: add app shell, i18n, and global styles"
```

---

## Phase 2: Game Logic

### Task 3: Copy and Adapt Core Game Logic

**Files:**
- Create: `src/lib/game/scoring.ts` (copy from 82-0, add VersusTeamResult)
- Create: `src/lib/game/spinner.ts` (copy from 82-0)
- Create: `src/lib/game/engine.ts` (copy from 82-0)
- Create: `src/lib/game/types.ts` (shared types)
- Copy: `src/data/players.json` (copy from 82-0)

**Step 1: Copy player data**

```bash
cp "E:/Projects/6月/82-0/src/data/players.json" "E:/Projects/6月/better 82-0/src/data/players.json"
```

**Step 2: Create `src/lib/game/scoring.ts`**

Copy exactly from `E:\Projects\6月\82-0\src\lib\game\scoring.ts`. No changes needed — interfaces `Player`, `TeamEra`, `Franchise`, `SpinResult`, `DraftedTeam` and functions `calculatePlayerScore`, `calculatePositionBonus`, `calculateEraBonus`, `calculateTeamScore` are all reusable.

**Step 3: Create `src/lib/game/spinner.ts`**

Copy exactly from `E:\Projects\6月\82-0\src\lib\game\spinner.ts`. Functions `getRandomSpin` and `generateGameId` are reusable.

**Step 4: Create `src/lib/game/engine.ts`**

Copy exactly from `E:\Projects\6月\82-0\src\lib\game\engine.ts`. Functions `simulateSeason`, `generateOpponentRating`, `sigmoid`, `getResultTier` are reusable. Add one new export:

```typescript
/**
 * Compare two drafted teams and determine winner
 */
export function compareTeams(
  team1: DraftedTeam,
  team2: DraftedTeam
): { winner: 1 | 2 | 'tie'; team1: DraftedTeam; team2: DraftedTeam } {
  if (team1.wins > team2.wins) return { winner: 1, team1, team2 };
  if (team2.wins > team1.wins) return { winner: 2, team1, team2 };
  // Tiebreak: higher finalScore
  if (team1.finalScore > team2.finalScore) return { winner: 1, team1, team2 };
  if (team2.finalScore > team1.finalScore) return { winner: 2, team1, team2 };
  return { winner: 'tie', team1, team2 };
}
```

**Step 5: Verify imports resolve**

Create a temporary test by running:
```bash
cd "E:/Projects/6月/better 82-0" && pnpm exec tsx -e "
import { calculatePlayerScore } from './src/lib/game/scoring';
import { getRandomSpin } from './src/lib/game/spinner';
import { simulateSeason, compareTeams } from './src/lib/game/engine';
import playerData from './src/data/players.json';
console.log('Player score test:', calculatePlayerScore({name:'Test',position:'PG',ppg:20,rpg:5,apg:8,spg:1.5,bpg:0.3,rating:85,image:''}));
console.log('Spin test:', getRandomSpin(playerData as any)?.franchise.franchise);
console.log('All game logic modules loaded successfully');
"
```
Expected: Scores print without errors

**Step 6: Commit**

```bash
git add -A
git commit -m "feat: add core game logic (scoring, spinner, engine, player data)"
```

---

### Task 4: Implement AI Opponent Logic

**Files:**
- Create: `src/lib/game/ai.ts`

**Step 1: Create `src/lib/game/ai.ts`**

```typescript
import { Player, calculatePlayerScore, calculatePositionBonus, calculateEraBonus } from './scoring';
import { SpinResult } from './scoring';

/**
 * AI strategy: Greedy with position-awareness
 * 80% optimal pick, 20% random for variety
 */
export function aiSelectPlayer(
  spin: SpinResult,
  currentTeam: Player[],
  currentEras: number[]
): Player {
  const isRandom = Math.random() < 0.2;

  if (isRandom) {
    return spin.availablePlayers[
      Math.floor(Math.random() * spin.availablePlayers.length)
    ];
  }

  // Greedy: evaluate each candidate
  const filledPositions = new Set(currentTeam.map(p => p.position));
  const missingPositions = ['PG', 'SG', 'SF', 'PF', 'C'].filter(
    p => !filledPositions.has(p as any)
  );

  const scored = spin.availablePlayers.map(player => {
    let score = calculatePlayerScore(player);

    // Bonus for filling missing position
    if (missingPositions.includes(player.position)) {
      score *= 1.3;
    }

    // Estimate team with this player
    const projectedTeam = [...currentTeam, player];
    const projectedEras = [...currentEras, spin.era.decade];
    const posBonus = calculatePositionBonus(projectedTeam);
    const eraBonus = calculateEraBonus(projectedTeam, projectedEras);
    score *= posBonus * eraBonus;

    return { player, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].player;
}
```

**Step 2: Verify AI module loads**

```bash
cd "E:/Projects/6月/better 82-0" && pnpm exec tsx -e "
import { aiSelectPlayer } from './src/lib/game/ai';
import { getRandomSpin } from './src/lib/game/spinner';
import playerData from './src/data/players.json';
const spin = getRandomSpin(playerData as any);
if (spin) {
  const pick = aiSelectPlayer(spin, [], []);
  console.log('AI picked:', pick.name, pick.position);
}
"
```

**Step 3: Commit**

```bash
git add -A
git commit -m "feat: add AI opponent with greedy strategy"
```

---

## Phase 3: Shared UI Components

### Task 5: Create Shared Game Components

**Files:**
- Create: `src/components/game/PlayerCard.tsx`
- Create: `src/components/game/RosterBoard.tsx`
- Create: `src/components/game/SpinDisplay.tsx`

**Step 1: Create `src/components/game/PlayerCard.tsx`**

Adapt from existing project. Same interface, updated color scheme:

```typescript
'use client';

import { motion } from 'framer-motion';
import type { Player } from '@/lib/game/scoring';
import { User } from 'lucide-react';

interface PlayerCardProps {
  player: Player;
  onSelect: (player: Player) => void;
  disabled?: boolean;
  highlight?: boolean;  // NEW: for PK mode active player
}

export function PlayerCard({ player, onSelect, disabled, highlight }: PlayerCardProps) {
  const posColors: Record<string, string> = {
    PG: 'bg-blue-600',
    SG: 'bg-red-600',
    SF: 'bg-green-600',
    PF: 'bg-purple-600',
    C: 'bg-orange-600',
  };

  const ratingTier =
    player.rating >= 95 ? 'text-cyan-300 bg-cyan-500/20 border border-cyan-500/30'
    : player.rating >= 90 ? 'text-yellow-300 bg-yellow-500/20 border border-yellow-500/30'
    : player.rating >= 85 ? 'text-gray-300 bg-gray-500/20 border border-gray-500/30'
    : 'text-amber-600 bg-amber-500/20 border border-amber-500/30';

  return (
    <motion.button
      onClick={() => !disabled && onSelect(player)}
      whileHover={disabled ? {} : { scale: 1.03 }}
      whileTap={disabled ? {} : { scale: 0.98 }}
      className={`relative w-full overflow-hidden rounded-2xl border-2 bg-white text-left transition-all ${
        highlight
          ? 'border-orange-500 ring-2 ring-orange-500/50 shadow-lg'
          : 'border-black hover:border-orange-500/50 hover:shadow-md'
      } ${disabled ? 'cursor-not-allowed opacity-40' : ''}`}
    >
      <div className="flex items-center gap-3 px-4 pt-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#1A2332]">
          <User className="h-6 w-6 text-white/60" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-bold text-[#1A1A1A]">{player.name}</h3>
          <div className="flex items-center gap-2">
            <span className={`rounded-full px-2 py-0.5 text-xs font-bold text-white ${posColors[player.position] || 'bg-gray-600'}`}>
              {player.position}
            </span>
            <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${ratingTier}`}>
              {player.rating} OVR
            </span>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-5 gap-1 border-t border-black/10 px-4 py-3 mt-3">
        {[
          { label: 'PPG', value: player.ppg },
          { label: 'RPG', value: player.rpg },
          { label: 'APG', value: player.apg },
          { label: 'SPG', value: player.spg },
          { label: 'BPG', value: player.bpg },
        ].map(s => (
          <div key={s.label} className="text-center">
            <div className="text-xs text-[#6B7280]">{s.label}</div>
            <div className="text-sm font-semibold">{s.value}</div>
          </div>
        ))}
      </div>
    </motion.button>
  );
}
```

**Step 2: Create `src/components/game/RosterBoard.tsx`**

Redesigned as basketball formation layout (C/PF top, SF/SG middle, PG bottom) on navy panel:

```typescript
'use client';

import { motion, AnimatePresence } from 'framer-motion';
import type { Player } from '@/lib/game/scoring';
import { User, Plus } from 'lucide-react';

interface RosterBoardProps {
  players: Player[];
  maxSlots?: number;
  title?: string;
  accentColor?: 'orange' | 'blue';
}

const FORMATION = [
  ['C', 'PF'],
  ['SF', 'SG'],
  ['PG'],
];

export function RosterBoard({ players, maxSlots = 5, title = 'Your Roster', accentColor = 'orange' }: RosterBoardProps) {
  const filledPositions = new Set(players.map(p => p.position));
  const accent = accentColor === 'orange'
    ? { bg: 'bg-orange-500', text: 'text-orange-400', ring: 'ring-orange-500/40', grad: 'from-orange-500/20 to-orange-600/20' }
    : { bg: 'bg-blue-600', text: 'text-blue-400', ring: 'ring-blue-500/40', grad: 'from-blue-500/20 to-blue-600/20' };

  return (
    <div className="rounded-2xl border-2 border-black bg-[#1A2332] p-6 shadow-lg">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold text-white">{title}</h3>
        <div className="flex gap-1.5">
          {['PG','SG','SF','PF','C'].map(pos => (
            <span key={pos} className={`rounded px-1.5 py-0.5 text-xs font-bold transition-colors ${
              filledPositions.has(pos as any) ? `${accent.text} bg-white/10` : 'text-white/30 bg-white/5'
            }`}>{pos}</span>
          ))}
        </div>
      </div>

      {/* Basketball formation layout */}
      <div className="flex flex-col items-center gap-4">
        {FORMATION.map((row, ri) => (
          <div key={ri} className="flex gap-6">
            {row.map(pos => {
              const player = players.find(p => p.position === pos);
              return (
                <AnimatePresence key={pos} mode="popLayout">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                    className="flex flex-col items-center"
                  >
                    {player ? (
                      <div className="flex flex-col items-center gap-1.5">
                        <div className={`flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br ${accent.grad} ring-2 ${accent.ring}`}>
                          <User className="h-8 w-8 text-white/60" />
                        </div>
                        <span className="max-w-[80px] truncate text-center text-xs font-semibold text-white">{player.name}</span>
                        <span className={`rounded ${accent.text} bg-white/10 px-1.5 py-0.5 text-[10px] font-medium`}>{player.position}</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-1.5">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-white/20">
                          <Plus className="h-6 w-6 text-white/20" />
                        </div>
                        <span className="text-xs text-white/30">{pos}</span>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
```

**Step 3: Create `src/components/game/SpinDisplay.tsx`**

Shows franchise name (orange box) and era (blue box):

```typescript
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
```

**Step 4: Commit**

```bash
git add -A
git commit -m "feat: add shared game components (PlayerCard, RosterBoard, SpinDisplay)"
```

---

## Phase 4: Solo Game Mode

### Task 6: Build Solo Game Page

**Files:**
- Create: `src/components/game/SoloGame.tsx`
- Create: `src/components/game/ResultCard.tsx`
- Create: `src/app/[locale]/play/page.tsx`

**Step 1: Create `src/components/game/SoloGame.tsx`**

State machine: `ready → spinning → selecting → [ready for next round | result]`
5 rounds. Uses `useReducer` for clean state management.

```typescript
'use client';

import { useReducer, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { PlayerCard } from './PlayerCard';
import { RosterBoard } from './RosterBoard';
import { SpinDisplay } from './SpinDisplay';
import { ResultCard } from './ResultCard';
import { getRandomSpin } from '@/lib/game/spinner';
import { simulateSeason } from '@/lib/game/engine';
import type { Player, SpinResult, DraftedTeam } from '@/lib/game/scoring';
import { generateGameId } from '@/lib/game/spinner';
import playerData from '@/data/players.json';

type Phase = 'ready' | 'spinning' | 'selecting' | 'result';

interface GameState {
  phase: Phase;
  spinCount: number;
  currentSpin: SpinResult | null;
  selectedPlayers: Player[];
  selectedEras: number[];
  draftedTeam: DraftedTeam | null;
}

const INITIAL_STATE: GameState = {
  phase: 'ready',
  spinCount: 0,
  currentSpin: null,
  selectedPlayers: [],
  selectedEras: [],
  draftedTeam: null,
};

type Action =
  | { type: 'SPIN' }
  | { type: 'SPIN_COMPLETE'; spin: SpinResult }
  | { type: 'SPIN_EMPTY' }
  | { type: 'SELECT_PLAYER'; player: Player }
  | { type: 'PLAY_AGAIN' };

function gameReducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'SPIN':
      return { ...state, phase: 'spinning' };
    case 'SPIN_COMPLETE':
      return { ...state, phase: 'selecting', currentSpin: action.spin };
    case 'SPIN_EMPTY':
      return { ...state, phase: 'ready' };
    case 'SELECT_PLAYER': {
      const newPlayers = [...state.selectedPlayers, action.player];
      const newEras = state.currentSpin
        ? [...state.selectedEras, state.currentSpin.era.decade]
        : state.selectedEras;
      const newSpinCount = state.spinCount + 1;

      if (newSpinCount >= 5) {
        const { result, teamScore } = simulateSeason(newPlayers, newEras);
        return {
          ...state,
          phase: 'result',
          spinCount: newSpinCount,
          currentSpin: null,
          selectedPlayers: newPlayers,
          selectedEras: newEras,
          draftedTeam: {
            id: generateGameId(),
            players: newPlayers,
            ...teamScore,
            wins: result.wins,
            losses: result.losses,
            createdAt: new Date().toISOString(),
          },
        };
      }

      return {
        ...state,
        phase: 'ready',
        spinCount: newSpinCount,
        currentSpin: null,
        selectedPlayers: newPlayers,
        selectedEras: newEras,
      };
    }
    case 'PLAY_AGAIN':
      return INITIAL_STATE;
  }
}

const TOTAL_SPINS = 5;
const spring = { type: 'spring' as const, stiffness: 300, damping: 30 };

export function SoloGame() {
  const t = useTranslations('game');
  const [state, dispatch] = useReducer(gameReducer, INITIAL_STATE);

  const handleSpin = useCallback(() => {
    dispatch({ type: 'SPIN' });
    const filledPositions = state.selectedPlayers.map(p => p.position);
    const spin = getRandomSpin(playerData as any, [], [], filledPositions);

    setTimeout(() => {
      if (spin && spin.availablePlayers.length > 0) {
        dispatch({ type: 'SPIN_COMPLETE', spin });
      } else {
        dispatch({ type: 'SPIN_EMPTY' });
      }
    }, 800);
  }, [state.selectedPlayers]);

  const handleSelectPlayer = useCallback((player: Player) => {
    dispatch({ type: 'SELECT_PLAYER', player });
  }, []);

  const handleSaveToLeaderboard = useCallback((team: DraftedTeam) => {
    try {
      const existing = JSON.parse(localStorage.getItem('better-82-0-leaderboard') || '[]');
      const updated = [team, ...existing].slice(0, 50);
      localStorage.setItem('better-82-0-leaderboard', JSON.stringify(updated));
    } catch { /* ignore */ }
  }, []);

  if (state.phase === 'result' && state.draftedTeam) {
    return (
      <ResultCard
        team={state.draftedTeam}
        onPlayAgain={() => dispatch({ type: 'PLAY_AGAIN' })}
        onSaveToLeaderboard={handleSaveToLeaderboard}
      />
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Left: Spin + Selection */}
        <div>
          <AnimatePresence mode="wait">
            {(state.phase === 'ready' || state.phase === 'spinning') && !state.currentSpin && (
              <motion.div
                key="spin"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={spring}
                className="flex flex-col items-center gap-6 py-12"
              >
                <h2 className="text-2xl font-black">
                  {t('spin_count', { current: Math.min(state.spinCount + 1, TOTAL_SPINS), total: TOTAL_SPINS })}
                </h2>
                {state.phase === 'spinning' ? (
                  <SpinDisplay spin={null} isSpinning />
                ) : (
                  <motion.button
                    onClick={handleSpin}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 px-12 py-5 text-2xl font-black text-white shadow-lg shadow-orange-500/30 transition-all hover:shadow-orange-500/50"
                  >
                    {t('spin_button')}
                  </motion.button>
                )}
              </motion.div>
            )}

            {state.phase === 'selecting' && state.currentSpin && (
              <motion.div
                key="select"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={spring}
              >
                <div className="mb-6 flex justify-center">
                  <SpinDisplay spin={state.currentSpin} isSpinning={false} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {state.currentSpin.availablePlayers.map(player => (
                    <PlayerCard key={player.name} player={player} onSelect={handleSelectPlayer} />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right: Roster Board */}
        <div>
          <RosterBoard players={state.selectedPlayers} />
        </div>
      </div>
    </div>
  );
}
```

**Step 2: Create `src/components/game/ResultCard.tsx`**

```typescript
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

  // Auto-save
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
```

**Step 3: Create `src/app/[locale]/play/page.tsx`**

```typescript
import { setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import { SoloGame } from '@/components/game/SoloGame';

export default function PlayPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = use(params);
  setRequestLocale(locale);
  return <SoloGame />;
}
```

**Step 4: Verify solo game works**

Run: `pnpm dev`, navigate to `/play`
Expected: Spin button visible, roster board on right (desktop) or below (mobile)

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: add solo game mode with spin-draft-simulate flow"
```

---

## Phase 5: VS Battle Mode

### Task 7: Build VS Battle Game

**Files:**
- Create: `src/components/game/VersusGame.tsx`
- Create: `src/components/game/VersusResult.tsx`
- Create: `src/app/[locale]/versus/page.tsx`

**Step 1: Create `src/components/game/VersusGame.tsx`**

10-round alternating draft (5 per player). State machine handles turns. AI uses `aiSelectPlayer`.

```typescript
'use client';

import { useReducer, useCallback, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { PlayerCard } from './PlayerCard';
import { RosterBoard } from './RosterBoard';
import { SpinDisplay } from './SpinDisplay';
import { VersusResult } from './VersusResult';
import { getRandomSpin } from '@/lib/game/spinner';
import { simulateSeason, compareTeams } from '@/lib/game/engine';
import { aiSelectPlayer } from '@/lib/game/ai';
import { generateGameId } from '@/lib/game/spinner';
import type { Player, SpinResult, DraftedTeam } from '@/lib/game/scoring';
import playerData from '@/data/players.json';

type VersusMode = 'select' | 'playing';
type Turn = 1 | 2;
type Phase = 'ready' | 'spinning' | 'selecting' | 'result';

interface VersusState {
  mode: 'local' | 'ai';
  versusMode: VersusMode;
  phase: Phase;
  round: number;
  turn: Turn;
  currentSpin: SpinResult | null;
  p1Players: Player[];
  p1Eras: number[];
  p2Players: Player[];
  p2Eras: number[];
  p1Team: DraftedTeam | null;
  p2Team: DraftedTeam | null;
  winner: 1 | 2 | 'tie' | null;
}

const INITIAL: VersusState = {
  mode: 'local',
  versusMode: 'select',
  phase: 'ready',
  round: 0,
  turn: 1,
  currentSpin: null,
  p1Players: [],
  p1Eras: [],
  p2Players: [],
  p2Eras: [],
  p1Team: null,
  p2Team: null,
  winner: null,
};

const TOTAL_ROUNDS = 10;

type Action =
  | { type: 'SELECT_MODE'; mode: 'local' | 'ai' }
  | { type: 'SPIN' }
  | { type: 'SPIN_COMPLETE'; spin: SpinResult }
  | { type: 'SELECT_PLAYER'; player: Player }
  | { type: 'PLAY_AGAIN' };

function getActivePlayers(state: VersusState): { players: Player[]; eras: number[] } {
  return state.turn === 1
    ? { players: state.p1Players, eras: state.p1Eras }
    : { players: state.p2Players, eras: state.p2Eras };
}

function versusReducer(state: VersusState, action: Action): VersusState {
  switch (action.type) {
    case 'SELECT_MODE':
      return { ...state, mode: action.mode, versusMode: 'playing', phase: 'ready' };

    case 'SPIN':
      return { ...state, phase: 'spinning' };

    case 'SPIN_COMPLETE':
      return { ...state, phase: 'selecting', currentSpin: action.spin };

    case 'SELECT_PLAYER': {
      const isP1 = state.turn === 1;
      const newP1Players = isP1 ? [...state.p1Players, action.player] : state.p1Players;
      const newP1Eras = isP1 && state.currentSpin ? [...state.p1Eras, state.currentSpin.era.decade] : state.p1Eras;
      const newP2Players = !isP1 ? [...state.p2Players, action.player] : state.p2Players;
      const newP2Eras = !isP1 && state.currentSpin ? [...state.p2Eras, state.currentSpin.era.decade] : state.p2Eras;
      const newRound = state.round + 1;

      if (newRound >= TOTAL_ROUNDS) {
        const p1Result = simulateSeason(newP1Players, newP1Eras);
        const p2Result = simulateSeason(newP2Players, newP2Eras);
        const p1Team: DraftedTeam = {
          id: generateGameId(), players: newP1Players, ...p1Result.teamScore,
          wins: p1Result.result.wins, losses: p1Result.result.losses, createdAt: new Date().toISOString(),
        };
        const p2Team: DraftedTeam = {
          id: generateGameId(), players: newP2Players, ...p2Result.teamScore,
          wins: p2Result.result.wins, losses: p2Result.result.losses, createdAt: new Date().toISOString(),
        };
        const comparison = compareTeams(p1Team, p2Team);
        return {
          ...state, phase: 'result', round: newRound,
          p1Players: newP1Players, p1Eras: newP1Eras,
          p2Players: newP2Players, p2Eras: newP2Eras,
          p1Team, p2Team, winner: comparison.winner,
        };
      }

      return {
        ...state, phase: 'ready', round: newRound,
        turn: isP1 ? 2 : 1,
        p1Players: newP1Players, p1Eras: newP1Eras,
        p2Players: newP2Players, p2Eras: newP2Eras,
        currentSpin: null,
      };
    }

    case 'PLAY_AGAIN':
      return INITIAL;
  }
}

const spring = { type: 'spring' as const, stiffness: 300, damping: 30 };

export function VersusGame() {
  const t = useTranslations('game');
  const vt = useTranslations('versus');
  const [state, dispatch] = useReducer(versusReducer, INITIAL);

  const active = getActivePlayers(state);

  const handleSpin = useCallback(() => {
    dispatch({ type: 'SPIN' });
    const filledPositions = active.players.map(p => p.position);
    const spin = getRandomSpin(playerData as any, [], [], filledPositions);
    setTimeout(() => {
      if (spin && spin.availablePlayers.length > 0) {
        dispatch({ type: 'SPIN_COMPLETE', spin });
      }
    }, 800);
  }, [active.players]);

  const handleSelectPlayer = useCallback((player: Player) => {
    dispatch({ type: 'SELECT_PLAYER', player });
  }, []);

  // AI auto-play on P2 turn
  useEffect(() => {
    if (state.mode !== 'ai' || state.turn !== 1 || state.phase !== 'selecting' || !state.currentSpin) return;
    const timer = setTimeout(() => {
      const pick = aiSelectPlayer(state.currentSpin!, state.p2Players, state.p2Eras);
      dispatch({ type: 'SELECT_PLAYER', player: pick });
    }, 600);
    return () => clearTimeout(timer);
  }, [state.mode, state.turn, state.phase, state.currentSpin, state.p2Players, state.p2Eras]);

  // AI auto-spin
  useEffect(() => {
    if (state.mode !== 'ai' || state.turn !== 1 || state.phase !== 'ready' || state.versusMode !== 'playing') return;
    const timer = setTimeout(() => {
      dispatch({ type: 'SPIN' });
      const filledPositions = state.p2Players.map(p => p.position);
      const spin = getRandomSpin(playerData as any, [], [], filledPositions);
      setTimeout(() => {
        if (spin && spin.availablePlayers.length > 0) {
          dispatch({ type: 'SPIN_COMPLETE', spin });
        }
      }, 800);
    }, 400);
    return () => clearTimeout(timer);
  }, [state.mode, state.turn, state.phase, state.versusMode, state.p2Players]);

  // Mode selection
  if (state.versusMode === 'select') {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4">
        <div className="text-center">
          <h2 className="mb-8 text-3xl font-black">{vt('mode_select_title')}</h2>
          <div className="flex gap-6">
            <motion.button
              onClick={() => dispatch({ type: 'SELECT_MODE', mode: 'local' })}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-56 rounded-2xl border-2 border-black bg-orange-500 p-8 text-white shadow-lg"
            >
              <div className="text-4xl mb-3">👥</div>
              <div className="text-xl font-black">{t('local_pk')}</div>
              <div className="text-sm mt-1 opacity-80">Pass & Play</div>
            </motion.button>
            <motion.button
              onClick={() => dispatch({ type: 'SELECT_MODE', mode: 'ai' })}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-56 rounded-2xl border-2 border-black bg-blue-600 p-8 text-white shadow-lg"
            >
              <div className="text-4xl mb-3">🤖</div>
              <div className="text-xl font-black">{t('vs_ai')}</div>
              <div className="text-sm mt-1 opacity-80">VS Computer</div>
            </motion.button>
          </div>
        </div>
      </div>
    );
  }

  // Result
  if (state.phase === 'result' && state.p1Team && state.p2Team) {
    return (
      <VersusResult
        p1Team={state.p1Team}
        p2Team={state.p2Team}
        winner={state.winner!}
        onPlayAgain={() => dispatch({ type: 'PLAY_AGAIN' })}
      />
    );
  }

  const isP1Turn = state.turn === 1;
  const turnName = isP1Turn ? t('p1_name') : (state.mode === 'ai' ? t('ai_name') : t('p2_name'));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Turn indicator */}
      <div className="mb-6 text-center">
        <div className={`inline-block rounded-full px-6 py-2 text-lg font-black text-white ${isP1Turn ? 'bg-orange-500' : 'bg-blue-600'}`}>
          {t('player_turn', { player: turnName })}
        </div>
        <div className="mt-2 text-sm text-[#6B7280]">
          {t('round_label', { current: state.round + 1, total: TOTAL_ROUNDS })}
        </div>
      </div>

      {/* Dual Roster Boards */}
      <div className="mb-8 grid gap-6 md:grid-cols-2">
        <RosterBoard
          players={state.p1Players}
          title={t('p1_name')}
          accentColor="orange"
        />
        <RosterBoard
          players={state.p2Players}
          title={state.mode === 'ai' ? t('ai_name') : t('p2_name')}
          accentColor="blue"
        />
      </div>

      {/* Spin / Selection area */}
      <AnimatePresence mode="wait">
        {(state.phase === 'ready' || state.phase === 'spinning') && !state.currentSpin && (
          <motion.div key="spin" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={spring} className="flex flex-col items-center gap-4 py-8">
            {state.phase === 'spinning' ? (
              <SpinDisplay spin={null} isSpinning />
            ) : (
              <motion.button
                onClick={handleSpin}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`rounded-2xl px-12 py-5 text-2xl font-black text-white shadow-lg transition-all ${
                  isP1Turn
                    ? 'bg-gradient-to-r from-orange-500 to-orange-600 shadow-orange-500/30 hover:shadow-orange-500/50'
                    : 'bg-gradient-to-r from-blue-500 to-blue-600 shadow-blue-500/30 hover:shadow-blue-500/50'
                }`}
              >
                {t('spin_button')}
              </motion.button>
            )}
          </motion.div>
        )}

        {state.phase === 'selecting' && state.currentSpin && (
          <motion.div key="select" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={spring}>
            <div className="mb-6 flex justify-center">
              <SpinDisplay spin={state.currentSpin} isSpinning={false} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {state.currentSpin.availablePlayers.map(player => (
                <PlayerCard
                  key={player.name}
                  player={player}
                  onSelect={handleSelectPlayer}
                  highlight={true}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
```

**Step 2: Create `src/components/game/VersusResult.tsx`**

```typescript
'use client';

import { motion } from 'framer-motion';
import { Trophy, RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { DraftedTeam } from '@/lib/game/scoring';

interface VersusResultProps {
  p1Team: DraftedTeam;
  p2Team: DraftedTeam;
  winner: 1 | 2 | 'tie';
  onPlayAgain: () => void;
}

export function VersusResult({ p1Team, p2Team, winner, onPlayAgain }: VersusResultProps) {
  const t = useTranslations('versus');

  const winnerName = winner === 1 ? 'Player 1' : winner === 2 ? 'Player 2' : 'Tie';

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mx-auto max-w-3xl px-4 py-12">
      <div className="text-center mb-8">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }} className="inline-block">
          <Trophy className="h-16 w-16 text-orange-500 mx-auto mb-4" />
        </motion.div>
        <h2 className="text-4xl font-black">
          {winner === 'tie' ? "It's a Tie!" : t('winner', { player: winnerName })}
        </h2>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* P1 Card */}
        <TeamResultCard team={p1Team} label="Player 1" isWinner={winner === 1} accent="orange" />

        {/* P2 Card */}
        <TeamResultCard team={p2Team} label={winner === 2 ? 'Player 2' : 'CPU'} isWinner={winner === 2} accent="blue" />
      </div>

      <div className="mt-8 text-center">
        <button onClick={onPlayAgain} className="rounded-xl bg-orange-500 px-8 py-3 font-bold text-white hover:bg-orange-600">
          <RotateCcw className="mr-2 inline h-4 w-4" /> Play Again
        </button>
      </div>
    </motion.div>
  );
}

function TeamResultCard({ team, label, isWinner, accent }: { team: DraftedTeam; label: string; isWinner: boolean; accent: 'orange' | 'blue' }) {
  const borderColor = accent === 'orange' ? 'border-orange-500' : 'border-blue-500';
  const textColor = accent === 'orange' ? 'text-orange-500' : 'text-blue-500';

  return (
    <div className={`rounded-2xl border-2 ${isWinner ? borderColor : 'border-black'} bg-white p-6 shadow-lg ${isWinner ? 'ring-2 ring-orange-500/30' : ''}`}>
      <div className="text-center mb-4">
        <div className="text-lg font-bold">{label}</div>
        <div className={`text-5xl font-black ${textColor}`}>{team.wins}-{team.losses}</div>
        <div className="text-sm text-[#6B7280]">Score: {team.finalScore}</div>
      </div>
      <div className="space-y-1.5">
        {team.players.map((p, i) => (
          <div key={i} className="flex items-center justify-between rounded-lg bg-[#F5F0E6] px-3 py-1.5 text-sm">
            <span className="font-medium">{p.name}</span>
            <span className={`font-bold ${textColor}`}>{p.position}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
```

**Step 3: Create `src/app/[locale]/versus/page.tsx`**

```typescript
import { setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import { VersusGame } from '@/components/game/VersusGame';

export default function VersusPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = use(params);
  setRequestLocale(locale);
  return <VersusGame />;
}
```

**Step 4: Verify VS mode works**

Run: `pnpm dev`, navigate to `/versus`
Expected: Mode selection cards (Local PK / VS AI), clicking one starts 10-round draft

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: add VS battle mode with local PK and AI opponent"
```

---

## Phase 6: Homepage

### Task 8: Build Homepage with Mode Selection

**Files:**
- Modify: `src/app/[locale]/page.tsx`
- Create: `src/components/game/ModeSelect.tsx`

**Step 1: Create `src/components/game/ModeSelect.tsx`**

Large mode cards matching better-82-0.com design:

```typescript
'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/routing';

export function ModeSelect() {
  const t = useTranslations('home');

  return (
    <section className="flex min-h-[80vh] flex-col items-center justify-center px-4">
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
```

**Step 2: Update `src/app/[locale]/page.tsx`**

```typescript
import { setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import { ModeSelect } from '@/components/game/ModeSelect';

export default function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = use(params);
  setRequestLocale(locale);
  return <ModeSelect />;
}
```

**Step 3: Verify homepage**

Run: `pnpm dev`
Expected: Two mode cards (Solo orange, VS blue) centered on beige background

**Step 4: Commit**

```bash
git add -A
git commit -m "feat: add homepage with mode selection cards"
```

---

## Phase 7: Leaderboard

### Task 9: Build Leaderboard Page

**Files:**
- Create: `src/app/[locale]/leaderboard/page.tsx`
- Create: `src/components/game/LeaderboardContent.tsx`

**Step 1: Create `src/components/game/LeaderboardContent.tsx`**

```typescript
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
```

**Step 2: Create `src/app/[locale]/leaderboard/page.tsx`**

```typescript
import { setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import { LeaderboardContent } from '@/components/game/LeaderboardContent';

export default function LeaderboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = use(params);
  setRequestLocale(locale);
  return <LeaderboardContent />;
}
```

**Step 3: Verify leaderboard**

Navigate to `/leaderboard` — should show empty state or existing saved results

**Step 4: Commit**

```bash
git add -A
git commit -m "feat: add leaderboard page with localStorage persistence"
```

---

## Phase 8: Layout & Navigation

### Task 10: Add Header and Footer

**Files:**
- Create: `src/components/layout/Header.tsx`
- Modify: `src/app/[locale]/layout.tsx` (add Header)

**Step 1: Create `src/components/layout/Header.tsx`**

```typescript
'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/routing';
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
```

**Step 2: Update `src/app/[locale]/layout.tsx` to include Header**

Add `import { Header } from '@/components/layout/Header';` and place `<Header />` before `<main>`.

**Step 3: Verify navigation works**

Run: `pnpm dev` — all nav links should navigate correctly

**Step 4: Commit**

```bash
git add -A
git commit -m "feat: add header navigation with mobile menu"
```

---

## Phase 9: Cloudflare Deployment

### Task 11: Configure and Test Cloudflare Build

**Files:**
- Create: `open-next.config.ts` (if needed)

**Step 1: Build for Cloudflare**

```bash
cd "E:/Projects/6月/better 82-0"
pnpm build:cf
```

Expected: Build completes without errors. `.open-next/` directory created.

**Step 2: If build fails, fix issues**

Common issues:
- `middleware.ts` must use `defineCloudflareConfig` from `@opennextjs/cloudflare`
- No `fs` module usage in client code
- JSON imports must use `resolveJsonModule: true` in tsconfig
- Static generation with `generateStaticParams` must return valid params

**Step 3: Preview locally**

```bash
pnpm preview
```

Expected: App runs locally via Cloudflare Workers

**Step 4: Commit**

```bash
git add -A
git commit -m "chore: verify Cloudflare Pages build configuration"
```

---

## Summary

| Phase | Tasks | Description |
|-------|-------|-------------|
| 1 | Task 1-2 | Project scaffolding, app shell, styles |
| 2 | Task 3-4 | Game logic (scoring, spinner, engine, AI) |
| 3 | Task 5 | Shared UI components (PlayerCard, RosterBoard, SpinDisplay) |
| 4 | Task 6 | Solo game mode |
| 5 | Task 7 | VS battle mode (Local PK + AI) |
| 6 | Task 8 | Homepage with mode selection |
| 7 | Task 9 | Leaderboard page |
| 8 | Task 10 | Header/footer navigation |
| 9 | Task 11 | Cloudflare deployment verification |

**Total: 11 tasks, ~11 commits**
