const K = 32

function expected(a: number, b: number) {
  return 1 / (1 + Math.pow(10, (b - a) / 400))
}

export function newRatings(winnerElo: number, loserElo: number) {
  return {
    winner: Math.round(winnerElo + K * (1 - expected(winnerElo, loserElo))),
    loser: Math.round(loserElo + K * (0 - expected(loserElo, winnerElo))),
  }
}

// MaxDiff: best beats all 3, worst loses to all 3, middles get 1W vs worst + 1L vs best
export function newRatingsMaxDiff(elos: {
  best: number
  mid1: number
  mid2: number
  worst: number
}) {
  const { best, mid1, mid2, worst } = elos
  return {
    best: Math.round(
      best +
        K * (1 - expected(best, mid1)) +
        K * (1 - expected(best, mid2)) +
        K * (1 - expected(best, worst))
    ),
    mid1: Math.round(mid1 + K * (1 - expected(mid1, worst)) + K * (0 - expected(mid1, best))),
    mid2: Math.round(mid2 + K * (1 - expected(mid2, worst)) + K * (0 - expected(mid2, best))),
    worst: Math.round(
      worst +
        K * (0 - expected(worst, best)) +
        K * (0 - expected(worst, mid1)) +
        K * (0 - expected(worst, mid2))
    ),
  }
}
