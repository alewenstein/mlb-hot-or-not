import { NextRequest, NextResponse } from 'next/server'
import sql from '@/lib/db'
import { newRatings } from '@/lib/elo'

export async function POST(req: NextRequest) {
  const { winnerId, loserId } = await req.json()

  const [winner] = await sql`SELECT elo FROM players WHERE id = ${winnerId}`
  const [loser] = await sql`SELECT elo FROM players WHERE id = ${loserId}`

  if (!winner || !loser) {
    return NextResponse.json({ error: 'Player not found' }, { status: 404 })
  }

  const { winner: newWinnerElo, loser: newLoserElo } = newRatings(winner.elo, loser.elo)

  await sql`
    UPDATE players
    SET elo = ${newWinnerElo}, wins = wins + 1, games = games + 1
    WHERE id = ${winnerId}
  `

  await sql`
    UPDATE players
    SET elo = ${newLoserElo}, losses = losses + 1, games = games + 1
    WHERE id = ${loserId}
  `

  await sql`
    INSERT INTO votes (winner_id, loser_id)
    VALUES (${winnerId}, ${loserId})
  `

  return NextResponse.json({ success: true })
}
