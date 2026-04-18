import { NextResponse } from 'next/server'
import sql from '@/lib/db'

function normalizePosition(abbr: string): string {
  if (['LF', 'CF', 'RF', 'OF'].includes(abbr)) return 'OF'
  if (abbr === 'TWP') return 'P'
  return abbr
}

export async function POST() {
  // Create players table if not exists
  await sql`
    CREATE TABLE IF NOT EXISTS players (
      id SERIAL PRIMARY KEY,
      mlb_id INTEGER UNIQUE NOT NULL,
      name TEXT NOT NULL,
      team TEXT NOT NULL,
      headshot_url TEXT NOT NULL,
      elo REAL DEFAULT 1500,
      wins INTEGER DEFAULT 0,
      losses INTEGER DEFAULT 0,
      games INTEGER DEFAULT 0
    )
  `

  // Add position column if it doesn't exist yet (preserves all existing Elo data)
  await sql`ALTER TABLE players ADD COLUMN IF NOT EXISTS position TEXT`

  // Create matchups table for MaxDiff votes
  await sql`
    CREATE TABLE IF NOT EXISTS matchups (
      id SERIAL PRIMARY KEY,
      player1_id INTEGER REFERENCES players(id),
      player2_id INTEGER REFERENCES players(id),
      player3_id INTEGER REFERENCES players(id),
      player4_id INTEGER REFERENCES players(id),
      best_id INTEGER REFERENCES players(id),
      worst_id INTEGER REFERENCES players(id),
      position TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `

  // Fetch active 2026 MLB players
  const res = await fetch(
    'https://statsapi.mlb.com/api/v1/sports/1/players?season=2026&gameType=R',
    { cache: 'no-store' }
  )
  const data = await res.json()
  const players = data.people || []

  let upserted = 0
  for (const player of players) {
    const headshotUrl = `https://img.mlbstatic.com/mlb/images/players/head_shot/${player.id}.jpg`
    const teamName = player.currentTeam?.name || 'Free Agent'
    const position = normalizePosition(player.primaryPosition?.abbreviation || 'Unknown')

    await sql`
      INSERT INTO players (mlb_id, name, team, headshot_url, position)
      VALUES (${player.id}, ${player.fullName}, ${teamName}, ${headshotUrl}, ${position})
      ON CONFLICT (mlb_id) DO UPDATE SET
        headshot_url = EXCLUDED.headshot_url,
        team = EXCLUDED.team,
        position = EXCLUDED.position
    `
    upserted++
  }

  return NextResponse.json({ message: 'Migrated', upserted })
}
