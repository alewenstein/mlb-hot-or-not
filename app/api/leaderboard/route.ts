import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
import sql from '@/lib/db'

const POSITION_ORDER = ['C', '1B', '2B', '3B', 'SS', 'OF', 'P', 'DH']

export async function GET() {
  // Get all positions that have at least one qualified player
  const qualifiedPositions = await sql`
    SELECT DISTINCT position FROM players WHERE games >= 3 AND position IS NOT NULL
  `
  const positions = POSITION_ORDER.filter((p) =>
    qualifiedPositions.some((q) => q.position === p)
  )

  const result: Record<string, { hottest: unknown[]; ugliest: unknown[] }> = {}

  for (const position of positions) {
    const hottest = await sql`
      SELECT id, name, team, headshot_url, elo, wins, losses, games, position
      FROM players
      WHERE games >= 3 AND position = ${position}
      ORDER BY elo DESC
      LIMIT 9
    `
    const ugliest = await sql`
      SELECT id, name, team, headshot_url, elo, wins, losses, games, position
      FROM players
      WHERE games >= 3 AND position = ${position}
      ORDER BY elo ASC
      LIMIT 9
    `
    result[position] = { hottest, ugliest }
  }

  return NextResponse.json(result)
}
