import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
import sql from '@/lib/db'

export async function GET() {
  // Pick one of the least-played players, then a random opponent
  const [player1] = await sql`
    SELECT id, name, team, headshot_url, elo
    FROM players
    ORDER BY games ASC, RANDOM()
    LIMIT 1
  `

  const [player2] = await sql`
    SELECT id, name, team, headshot_url, elo
    FROM players
    WHERE id != ${player1.id}
    ORDER BY RANDOM()
    LIMIT 1
  `

  return NextResponse.json([player1, player2])
}
