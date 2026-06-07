import { Franchise, SpinResult } from './scoring';

// Import will be done at usage site since this is static data
// import playerData from '@/data/players.json';

/**
 * Get a random spin result from the player database
 */
export function getRandomSpin(
  playerData: { teams: Franchise[] },
  excludeFranchises: string[] = [],
  excludeDecades: number[] = [],
  excludePositions: string[] = []
): SpinResult | null {
  // Filter available franchises
  let availableFranchises = playerData.teams.filter(
    (t) => !excludeFranchises.includes(t.franchise)
  );

  if (availableFranchises.length === 0) {
    availableFranchises = playerData.teams; // Reset if all excluded
  }

  // Pick random franchise
  const franchise = availableFranchises[
    Math.floor(Math.random() * availableFranchises.length)
  ];

  // Filter available eras
  let availableEras = franchise.eras.filter(
    (e) => !excludeDecades.includes(e.decade)
  );

  if (availableEras.length === 0) {
    availableEras = franchise.eras; // Reset if all excluded
  }

  // Pick random era
  const era = availableEras[
    Math.floor(Math.random() * availableEras.length)
  ];

  // Show players from the era, filtering out excluded positions
  const availablePlayers = [...era.players]
    .filter((p) => !excludePositions.includes(p.position))
    .sort(() => Math.random() - 0.5);

  return {
    franchise,
    era,
    availablePlayers,
  };
}

/**
 * Generate a unique ID for a game result
 */
export function generateGameId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}
