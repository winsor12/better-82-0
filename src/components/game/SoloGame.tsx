'use client';

import { useReducer, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { PlayerCard } from './PlayerCard';
import { RosterBoard } from './RosterBoard';
import { SpinDisplay } from './SpinDisplay';
import { ResultCard } from './ResultCard';
import { getRandomSpin, rerollFranchise, rerollEra } from '@/lib/game/spinner';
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
  teamRerolled: boolean;
  eraRerolled: boolean;
}

const INITIAL_STATE: GameState = {
  phase: 'ready',
  spinCount: 0,
  currentSpin: null,
  selectedPlayers: [],
  selectedEras: [],
  draftedTeam: null,
  teamRerolled: false,
  eraRerolled: false,
};

type Action =
  | { type: 'SPIN' }
  | { type: 'SPIN_COMPLETE'; spin: SpinResult }
  | { type: 'SPIN_EMPTY' }
  | { type: 'SELECT_PLAYER'; player: Player }
  | { type: 'PLAY_AGAIN' }
  | { type: 'REROLL_TEAM'; spin: SpinResult }
  | { type: 'REROLL_ERA'; spin: SpinResult };

function gameReducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'SPIN':
      return { ...state, phase: 'spinning' };
    case 'SPIN_COMPLETE':
      return { ...state, phase: 'selecting', currentSpin: action.spin, teamRerolled: false, eraRerolled: false };
    case 'SPIN_EMPTY':
      return { ...state, phase: 'ready' };
    case 'REROLL_TEAM':
      return { ...state, currentSpin: action.spin, teamRerolled: true };
    case 'REROLL_ERA':
      return { ...state, currentSpin: action.spin, eraRerolled: true };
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
        teamRerolled: false,
        eraRerolled: false,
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
    const spin = getRandomSpin(playerData as { teams: any[] }, [], [], filledPositions);

    setTimeout(() => {
      if (spin && spin.availablePlayers.length > 0) {
        dispatch({ type: 'SPIN_COMPLETE', spin });
      } else {
        dispatch({ type: 'SPIN_EMPTY' });
      }
    }, 800);
  }, [state.selectedPlayers]);

  const handleRerollTeam = useCallback(() => {
    if (!state.currentSpin || state.teamRerolled) return;
    const filledPositions = state.selectedPlayers.map(p => p.position);
    const newSpin = rerollFranchise(playerData as { teams: any[] }, filledPositions);
    if (newSpin && newSpin.availablePlayers.length > 0) {
      dispatch({ type: 'REROLL_TEAM', spin: newSpin });
    }
  }, [state.currentSpin, state.teamRerolled, state.selectedPlayers]);

  const handleRerollEra = useCallback(() => {
    if (!state.currentSpin || state.eraRerolled) return;
    const usedDecades = state.selectedEras;
    const filledPositions = state.selectedPlayers.map(p => p.position);
    const newSpin = rerollEra(state.currentSpin.franchise, usedDecades, filledPositions);
    if (newSpin && newSpin.availablePlayers.length > 0) {
      dispatch({ type: 'REROLL_ERA', spin: newSpin });
    }
  }, [state.currentSpin, state.eraRerolled, state.selectedPlayers, state.selectedEras]);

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
      <AnimatePresence mode="wait">
        {(state.phase === 'ready' || state.phase === 'spinning') && !state.currentSpin && (
          <motion.div
            key="spin"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={spring}
            className="grid gap-8 lg:grid-cols-[1fr_360px]"
          >
            <div className="flex flex-col items-center gap-6 py-12">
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
            </div>
            <div>
              <RosterBoard players={state.selectedPlayers} />
            </div>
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
            <div className="flex justify-center">
              <SpinDisplay
                spin={state.currentSpin}
                isSpinning={false}
                teamRerolled={state.teamRerolled}
                eraRerolled={state.eraRerolled}
                onRerollTeam={handleRerollTeam}
                onRerollEra={handleRerollEra}
              />
            </div>
            <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
              <div className="flex flex-col gap-2 max-h-[85vh] overflow-y-auto">
                {state.currentSpin.availablePlayers.map(player => (
                  <PlayerCard key={player.name} player={player} onSelect={handleSelectPlayer} />
                ))}
              </div>
              <div>
                <RosterBoard players={state.selectedPlayers} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
