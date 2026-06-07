import { Player, SpinResult, calculatePlayerScore, calculatePositionBonus, calculateEraBonus } from './scoring';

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
    p => !filledPositions.has(p as Player['position'])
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
