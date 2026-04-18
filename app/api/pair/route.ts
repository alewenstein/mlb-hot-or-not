import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
import sql from '@/lib/db'

export async function GET() {
  const players = await sql`
    SELECT id, name, team, headshot_url, elo
    FROM players
    ORDER BY RANDOM()
    LIMIT 2
  `
  return NextResponse.json(players)
}
