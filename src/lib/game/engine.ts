import { Player, calculateTeamScore, DraftedTeam } from './scoring';

export interface SeasonResult {
  wins: number;
  losses: number;
  games: GameResult[];
}

export interface GameResult {
  gameNumber: number;
  opponentRating: number;
  won: boolean;
  margin: number;
}

/**
 * Sigmoid function to convert score difference to win probability
 */
function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x / 15));
}

/**
 * Generate a random opponent rating (between 25-55)
 * Represents the average NBA team quality
 */
function generateOpponentRating(): number {
  // Bell curve centered around 40
  const u1 = Math.random();
  const u2 = Math.random();
  const normal = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return Math.max(25, Math.min(55, 40 + normal * 7));
}

/**
 * Simulate an 82-game season
 */
export function simulateSeason(
  players: Player[],
  eraDecades: number[]
): { result: SeasonResult; teamScore: ReturnType<typeof calculateTeamScore> } {
  const teamScore = calculateTeamScore(players, eraDecades);

  const games: GameResult[] = [];
  let wins = 0;
  let losses = 0;

  for (let i = 0; i < 82; i++) {
    const opponentRating = generateOpponentRating();
    const scoreDiff = teamScore.finalScore / 5 - opponentRating;
    const winProbability = sigmoid(scoreDiff);
    const won = Math.random() < winProbability;

    const margin = won
      ? Math.floor(Math.random() * 15) + 1
      : -(Math.floor(Math.random() * 12) + 1);

    if (won) wins++;
    else losses++;

    games.push({
      gameNumber: i + 1,
      opponentRating: Math.round(opponentRating * 10) / 10,
      won,
      margin,
    });
  }

  return {
    result: { wins, losses, games },
    teamScore,
  };
}

/**
 * Get result description based on record
 */
export function getResultTier(wins: number): {
  tier: 'perfect' | 'legendary' | 'great' | 'good' | 'decent' | 'rough';
  emoji: string;
} {
  if (wins === 82) return { tier: 'perfect', emoji: '🏆' };
  if (wins >= 75) return { tier: 'legendary', emoji: '🔥' };
  if (wins >= 65) return { tier: 'great', emoji: '💪' };
  if (wins >= 50) return { tier: 'good', emoji: '👍' };
  if (wins >= 35) return { tier: 'decent', emoji: '😐' };
  return { tier: 'rough', emoji: '😬' };
}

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
