import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
import sql from '@/lib/db'

export async function GET() {
  const hottest = await sql`
    SELECT id, name, team, headshot_url, elo, wins, losses, games
    FROM players
    WHERE games >= 3
    ORDER BY elo DESC
    LIMIT 9
  `

  const ugliest = await sql`
    SELECT id, name, team, headshot_url, elo, wins, losses, games
    FROM players
    WHERE games >= 3
    ORDER BY elo ASC
    LIMIT 9
  `

  return NextResponse.json({ hottest, ugliest })
}
