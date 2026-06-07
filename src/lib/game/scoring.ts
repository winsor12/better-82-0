export interface Player {
  name: string;
  position: 'PG' | 'SG' | 'SF' | 'PF' | 'C';
  ppg: number;
  rpg: number;
  apg: number;
  spg: number;
  bpg: number;
  rating: number;
  image: string;
}

export interface TeamEra {
  decade: number;
  players: Player[];
}

export interface Franchise {
  franchise: string;
  abbreviation: string;
  eras: TeamEra[];
}

export interface SpinResult {
  franchise: Franchise;
  era: TeamEra;
  availablePlayers: Player[];
}

export interface DraftedTeam {
  id: string;
  players: Player[];
  totalRating: number;
  chemistryBonus: number;
  finalScore: number;
  wins: number;
  losses: number;
  createdAt: string;
}

/**
 * Calculate individual player score based on their stats
 */
export function calculatePlayerScore(player: Player): number {
  return (
    0.34 * player.ppg +
    0.59 * player.rpg +
    0.45 * player.apg +
    0.20 * player.spg +
    0.20 * player.bpg
  );
}

/**
 * Calculate position balance bonus (0.8 - 1.3)
 * Bonus for having diverse positions
 */
export function calculatePositionBonus(players: Player[]): number {
  const uniquePositions = new Set(players.map(p => p.position));
  const positionCount = uniquePositions.size;

  if (positionCount >= 5) return 1.3;  // Perfect balance
  if (positionCount === 4) return 1.15;
  if (positionCount === 3) return 1.0;
  if (positionCount === 2) return 0.9;
  return 0.8; // All same position
}

/**
 * Calculate era diversity bonus (0.9 - 1.2)
 * Bonus for drafting from different eras
 */
export function calculateEraBonus(players: Player[], allEras: number[]): number {
  const playerEras = new Set(allEras);
  const uniqueEras = playerEras.size;

  if (uniqueEras >= 5) return 1.2;
  if (uniqueEras === 4) return 1.1;
  if (uniqueEras === 3) return 1.0;
  if (uniqueEras === 2) return 0.95;
  return 0.9;
}

/**
 * Calculate total team score with all bonuses
 */
export function calculateTeamScore(
  players: Player[],
  eraDecades: number[]
): { totalRating: number; chemistryBonus: number; finalScore: number } {
  const baseScore = players.reduce((sum, p) => sum + calculatePlayerScore(p), 0);
  const positionBonus = calculatePositionBonus(players);
  const eraBonus = calculateEraBonus(players, eraDecades);
  const chemistryBonus = positionBonus * eraBonus;
  const finalScore = baseScore * chemistryBonus;

  return {
    totalRating: Math.round(baseScore * 10) / 10,
    chemistryBonus: Math.round(chemistryBonus * 100) / 100,
    finalScore: Math.round(finalScore * 10) / 10,
  };
}
