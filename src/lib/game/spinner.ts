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
 * Re-roll just the franchise, keeping the current era's decade structure
 * but picking a new random franchise and era from it
 */
export function rerollFranchise(
  playerData: { teams: Franchise[] },
  excludePositions: string[] = []
): SpinResult | null {
  const franchise = playerData.teams[
    Math.floor(Math.random() * playerData.teams.length)
  ];

  const era = franchise.eras[
    Math.floor(Math.random() * franchise.eras.length)
  ];

  const availablePlayers = [...era.players]
    .filter((p) => !excludePositions.includes(p.position))
    .sort(() => Math.random() - 0.5);

  return { franchise, era, availablePlayers };
}

/**
 * Re-roll just the era within the same franchise
 */
export function rerollEra(
  franchise: Franchise,
  excludeDecades: number[] = [],
  excludePositions: string[] = []
): SpinResult | null {
  let availableEras = franchise.eras.filter(
    (e) => !excludeDecades.includes(e.decade)
  );
  if (availableEras.length === 0) {
    availableEras = franchise.eras;
  }

  const era = availableEras[
    Math.floor(Math.random() * availableEras.length)
  ];

  const availablePlayers = [...era.players]
    .filter((p) => !excludePositions.includes(p.position))
    .sort(() => Math.random() - 0.5);

  return { franchise, era, availablePlayers };
}

/**
 * Generate a unique ID for a game result
 */
export function generateGameId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}
