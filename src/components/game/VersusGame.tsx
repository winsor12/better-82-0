'use client';

import { useReducer, useCallback, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { PlayerCard } from './PlayerCard';
import { RosterBoard } from './RosterBoard';
import { SpinDisplay } from './SpinDisplay';
import { VersusResult } from './VersusResult';
import { getRandomSpin, rerollFranchise, rerollEra, generateGameId } from '@/lib/game/spinner';
import { simulateSeason, compareTeams } from '@/lib/game/engine';
import { aiSelectPlayer } from '@/lib/game/ai';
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
  teamRerolled: boolean;
  eraRerolled: boolean;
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
  teamRerolled: false,
  eraRerolled: false,
};

const TOTAL_ROUNDS = 10;

type Action =
  | { type: 'SELECT_MODE'; mode: 'local' | 'ai' }
  | { type: 'SPIN' }
  | { type: 'SPIN_COMPLETE'; spin: SpinResult }
  | { type: 'SELECT_PLAYER'; player: Player }
  | { type: 'PLAY_AGAIN' }
  | { type: 'REROLL_TEAM'; spin: SpinResult }
  | { type: 'REROLL_ERA'; spin: SpinResult };

function versusReducer(state: VersusState, action: Action): VersusState {
  switch (action.type) {
    case 'SELECT_MODE':
      return { ...state, mode: action.mode, versusMode: 'playing', phase: 'ready' };

    case 'SPIN':
      return { ...state, phase: 'spinning' };

    case 'SPIN_COMPLETE':
      return { ...state, phase: 'selecting', currentSpin: action.spin, teamRerolled: false, eraRerolled: false };

    case 'REROLL_TEAM':
      return { ...state, currentSpin: action.spin, teamRerolled: true };

    case 'REROLL_ERA':
      return { ...state, currentSpin: action.spin, eraRerolled: true };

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
        teamRerolled: false, eraRerolled: false,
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

  const isP1Turn = state.turn === 1;
  const activePlayers = isP1Turn ? state.p1Players : state.p2Players;
  const activeEras = isP1Turn ? state.p1Eras : state.p2Eras;

  // Is this a human player's turn?
  const isHumanTurn = isP1Turn || state.mode === 'local';

  const handleSpin = useCallback(() => {
    dispatch({ type: 'SPIN' });
    const filledPositions = activePlayers.map(p => p.position);
    const spin = getRandomSpin(playerData as { teams: any[] }, [], [], filledPositions);
    setTimeout(() => {
      if (spin && spin.availablePlayers.length > 0) {
        dispatch({ type: 'SPIN_COMPLETE', spin });
      }
    }, 800);
  }, [activePlayers]);

  const handleRerollTeam = useCallback(() => {
    if (!state.currentSpin || state.teamRerolled) return;
    const filledPositions = activePlayers.map(p => p.position);
    const newSpin = rerollFranchise(playerData as { teams: any[] }, filledPositions);
    if (newSpin && newSpin.availablePlayers.length > 0) {
      dispatch({ type: 'REROLL_TEAM', spin: newSpin });
    }
  }, [state.currentSpin, state.teamRerolled, activePlayers]);

  const handleRerollEra = useCallback(() => {
    if (!state.currentSpin || state.eraRerolled) return;
    const filledPositions = activePlayers.map(p => p.position);
    const newSpin = rerollEra(state.currentSpin.franchise, activeEras, filledPositions);
    if (newSpin && newSpin.availablePlayers.length > 0) {
      dispatch({ type: 'REROLL_ERA', spin: newSpin });
    }
  }, [state.currentSpin, state.eraRerolled, activePlayers, activeEras]);

  const handleSelectPlayer = useCallback((player: Player) => {
    dispatch({ type: 'SELECT_PLAYER', player });
  }, []);

  // AI auto-select: spin → select, all automatic, no player cards shown
  useEffect(() => {
    if (state.mode !== 'ai' || state.turn !== 2 || state.phase !== 'ready' || state.versusMode !== 'playing') return;
    const timer = setTimeout(() => {
      dispatch({ type: 'SPIN' });
      const filledPositions = state.p2Players.map(p => p.position);
      const spin = getRandomSpin(playerData as { teams: any[] }, [], [], filledPositions);
      setTimeout(() => {
        if (spin && spin.availablePlayers.length > 0) {
          dispatch({ type: 'SPIN_COMPLETE', spin });
          // Immediately pick for AI
          setTimeout(() => {
            const pick = aiSelectPlayer(spin, state.p2Players, state.p2Eras);
            dispatch({ type: 'SELECT_PLAYER', player: pick });
          }, 400);
        }
      }, 800);
    }, 400);
    return () => clearTimeout(timer);
  }, [state.mode, state.turn, state.phase, state.versusMode, state.p2Players, state.p2Eras]);

  // Mode selection screen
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
              <div className="text-sm mt-1 opacity-80">Pass &amp; Play</div>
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

  // Result screen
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

  const turnName = isP1Turn ? t('p1_name') : (state.mode === 'ai' ? t('ai_name') : t('p2_name'));

  // AI turn: show "CPU is selecting..." instead of player cards
  const isAITurn = state.mode === 'ai' && state.turn === 2;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 text-center">
        <div className={`inline-block rounded-full px-6 py-2 text-lg font-black text-white ${isP1Turn ? 'bg-orange-500' : 'bg-blue-600'}`}>
          {t('player_turn', { player: turnName })}
        </div>
        <div className="mt-2 text-sm text-[#6B7280]">
          {t('round_label', { current: state.round + 1, total: TOTAL_ROUNDS })}
        </div>
      </div>

      <div className="mb-8 grid gap-6 md:grid-cols-2">
        <RosterBoard players={state.p1Players} title={t('p1_name')} accentColor="orange" />
        <RosterBoard players={state.p2Players} title={state.mode === 'ai' ? t('ai_name') : t('p2_name')} accentColor="blue" />
      </div>

      <AnimatePresence mode="wait">
        {/* AI turn: show selecting message */}
        {isAITurn && (
          <motion.div
            key="ai-selecting"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={spring}
            className="flex flex-col items-center gap-4 py-12"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, ease: 'linear', repeat: Infinity }}
              className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-dashed border-blue-500/40"
            >
              <div className="text-3xl">🤖</div>
            </motion.div>
            <p className="text-lg font-semibold text-blue-500">{t('ai_selecting')}</p>
          </motion.div>
        )}

        {/* Human turn: show spin button */}
        {!isAITurn && (state.phase === 'ready' || state.phase === 'spinning') && !state.currentSpin && (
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

        {/* Human selecting: show spin result + player cards */}
        {!isAITurn && state.phase === 'selecting' && state.currentSpin && (
          <motion.div key="select" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={spring}>
            <div className="mb-4 flex justify-center">
              <SpinDisplay
                spin={state.currentSpin}
                isSpinning={false}
                teamRerolled={state.teamRerolled}
                eraRerolled={state.eraRerolled}
                onRerollTeam={handleRerollTeam}
                onRerollEra={handleRerollEra}
              />
            </div>
            <div className="flex flex-col gap-2 max-h-[85vh] overflow-y-auto">
              {state.currentSpin.availablePlayers.map(player => (
                <PlayerCard key={player.name} player={player} onSelect={handleSelectPlayer} highlight={true} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
