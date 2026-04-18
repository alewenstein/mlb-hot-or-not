import { NextRequest, NextResponse } from 'next/server'
import sql from '@/lib/db'
import { newRatingsMaxDiff } from '@/lib/elo'

export async function POST(req: NextRequest) {
  const { bestId, worstId, mid1Id, mid2Id } = await req.json()

  const players = await sql`
    SELECT id, elo FROM players WHERE id IN (${bestId}, ${worstId}, ${mid1Id}, ${mid2Id})
  `

  if (players.length !== 4) {
    return NextResponse.json({ error: 'Player not found' }, { status: 404 })
  }

  const byId = Object.fromEntries(players.map((p) => [p.id, p.elo]))
  const newElos = newRatingsMaxDiff({
    best: byId[bestId],
    mid1: byId[mid1Id],
    mid2: byId[mid2Id],
    worst: byId[worstId],
  })

  await sql`UPDATE players SET elo = ${newElos.best}, wins = wins + 1, games = games + 1 WHERE id = ${bestId}`
  await sql`UPDATE players SET elo = ${newElos.worst}, losses = losses + 1, games = games + 1 WHERE id = ${worstId}`
  await sql`UPDATE players SET elo = ${newElos.mid1}, games = games + 1 WHERE id = ${mid1Id}`
  await sql`UPDATE players SET elo = ${newElos.mid2}, games = games + 1 WHERE id = ${mid2Id}`

  // Get position for the matchup record
  const [p] = await sql`SELECT position FROM players WHERE id = ${bestId}`

  await sql`
    INSERT INTO matchups (player1_id, player2_id, player3_id, player4_id, best_id, worst_id, position)
    VALUES (${bestId}, ${mid1Id}, ${mid2Id}, ${worstId}, ${bestId}, ${worstId}, ${p.position})
  `

  return NextResponse.json({ success: true })
}
