import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
import sql from '@/lib/db'

export async function GET() {
  // Pick a random eligible position (>= 4 players)
  const positions = await sql`
    SELECT position
    FROM players
    WHERE position IS NOT NULL
    GROUP BY position
    HAVING COUNT(*) >= 4
    ORDER BY RANDOM()
    LIMIT 1
  `

  if (!positions.length) {
    return NextResponse.json({ error: 'No eligible positions' }, { status: 500 })
  }

  const position = positions[0].position

  // Pick 4 least-played players from that position
  const players = await sql`
    SELECT id, name, team, headshot_url, elo, position
    FROM players
    WHERE position = ${position}
    ORDER BY games ASC, RANDOM()
    LIMIT 4
  `

  return NextResponse.json({ players, position })
}
