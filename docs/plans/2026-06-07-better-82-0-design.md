# Better 82-0 — Design Document

**Date:** 2026-06-07
**Status:** Approved
**Tech Stack:** Next.js 16 + TypeScript + Tailwind CSS 4 + Cloudflare Pages

---

## 1. Overview

A basketball team-building game inspired by [better-82-0.com](https://better-82-0.com/). Players spin random NBA franchise + decade combos, draft legendary players, and simulate an 82-game season. Three modes: Solo, Local PK (1v1), and VS AI.

## 2. Visual Design Direction

Based on better-82-0.com analysis:

### Color Palette
| Role        | Color    | Usage                              |
|-------------|----------|-------------------------------------|
| Background  | #F5F0E6  | Warm beige, retro court feel        |
| Primary     | #FF6B00  | Orange — spin buttons, highlights    |
| Secondary   | #1E40AF  | Blue — player 2 / decade badges     |
| Dark panel  | #1A2332  | Navy — roster board backgrounds     |
| Border      | #000000  | Black borders for cards/panels       |
| Text        | #1A1A1A  | Near-black body text                 |
| Muted       | #6B7280  | Gray for secondary text              |

### Layout
- **Homepage:** Vertically centered, grid-patterned background, two large mode cards (Hooper/Classic → Solo/PK)
- **Game page:** Left-right split
  - Left panel: Spin controls, current round info, instructions
  - Right panel: Navy roster board with 5 position slots in basketball formation (C/PF top, SF/SG middle, PG bottom)
- **PK mode:** Dual roster panels side-by-side, active player highlighted with border glow

## 3. Game Modes

### 3.1 Solo Mode
Flow matches existing 82-0: 5 rounds of spin → pick → fill roster → simulate season.

### 3.2 Local PK Mode
Two players on the same device alternate drafting:

```
Round 1:  P1 spins → P1 picks
Round 2:  P2 spins → P2 picks
Round 3:  P1 spins → P1 picks
...
Round 10: P2 spins → P2 picks
→ Both seasons simulated → Winner by most wins (tiebreak: finalScore)
```

### 3.3 VS AI Mode
Same as Local PK but Player 2 is an AI opponent.

**AI Strategy (Greedy):**
1. Filter available players by missing positions (80% optimal / 20% random)
2. Score each candidate: `playerScore × positionBonus × eraBonus`
3. Pick highest scored player

## 4. Core Mechanics

### Spin Algorithm
- Random franchise (can repeat across players)
- Random decade within franchise
- Show 3 candidates from that era
- Filter out positions already filled by current player

### Scoring Formula
```
playerScore = 0.34×PPG + 0.59×RPG + 0.45×APG + 0.20×SPG + 0.20×BPG
positionBonus = 0.8 – 1.3× (5 unique positions = max)
eraBonus = 0.9 – 1.2× (5 unique eras = max)
teamScore = avg(playerScores) × positionBonus × eraBonus
```

### Season Simulation
- 82 games against random opponents (bell curve rating ~40, range 25–55)
- Win probability via sigmoid: `1 / (1 + exp(-scoreDiff / 15))`
- Result tiers: Perfect (82), Legendary (75+), Great (65+), Good (50+), Decent (35+), Rough (<35)

## 5. Architecture

### File Structure
```
src/
├── app/
│   ├── [locale]/                  # i18n routes
│   │   ├── page.tsx               # Homepage (mode selection)
│   │   ├── play/
│   │   │   └── page.tsx           # Solo game
│   │   ├── versus/
│   │   │   └── page.tsx           # PK / VS AI game
│   │   └── leaderboard/
│   │       └── page.tsx           # Leaderboard
│   └── layout.tsx
├── components/
│   ├── game/
│   │   ├── SpinWheel.tsx          # Spin animation + franchise/era display
│   │   ├── PlayerCard.tsx         # Draftable player card
│   │   ├── RosterBoard.tsx        # 5-slot roster in basketball formation
│   │   ├── SeasonResult.tsx       # Win/loss record display
│   │   ├── VersusBoard.tsx        # Dual roster panel for PK
│   │   └── ModeSelect.tsx         # Homepage mode cards
│   └── ui/                        # shadcn components
├── lib/
│   └── game/
│       ├── scoring.ts             # Player/team score calculation
│       ├── spinner.ts             # Random spin generation
│       ├── engine.ts              # Season simulation
│       └── ai.ts                  # AI opponent logic
├── data/
│   └── players.json              # NBA player database (reused)
└── types/
    └── game.ts                    # TypeScript interfaces
```

### State Management
- React `useState` + `useReducer` for game state (no external state library needed)
- localStorage for leaderboard persistence
- Game state machine: `idle → spinning → selecting → [next round | result]`

### i18n
- `next-intl` for English/Chinese support
- English as primary language

## 6. Cloudflare Pages Deployment

Using `@opennextjs/cloudflare` adapter:
- `pnpm build:cf` → `opennextjs-cloudflare build`
- `pnpm deploy` → build + deploy
- Static assets + edge functions via Cloudflare Workers

Key considerations:
- No Node.js-specific APIs (use Web APIs only)
- Image optimization via Cloudflare Images (not Next.js Image)
- Edge-compatible middleware only

## 7. Pages & Components Breakdown

### Homepage (`/`)
- Two large cards: "Solo" (orange) and "VS Battle" (blue)
- Brief game description
- Leaderboard preview (top 5)

### Solo Game (`/play`)
- Left: Spin button, round counter, instructions
- Right: Roster board (navy panel, 5 slots)
- Spin reveals franchise + decade, shows 3 players
- After 5 picks → season simulation → result card

### VS Battle (`/versus`)
- Mode selection overlay: Local PK or VS AI
- Dual roster panels (P1 left, P2 right)
- Turn indicator with highlight
- Shared spin area (center)
- After 10 picks → dual simulation → comparison → winner announcement

### Leaderboard (`/leaderboard`)
- Top 50 teams from localStorage
- Sortable by wins, score, date
- Share button (copy result text)
