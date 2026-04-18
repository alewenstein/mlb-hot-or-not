import { NextResponse } from 'next/server'
import sql from '@/lib/db'

export async function POST() {
  // Create tables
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

  await sql`
    CREATE TABLE IF NOT EXISTS votes (
      id SERIAL PRIMARY KEY,
      winner_id INTEGER REFERENCES players(id),
      loser_id INTEGER REFERENCES players(id),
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

  let inserted = 0
  for (const player of players) {
    const headshotUrl = `https://img.mlbstatic.com/mlb/images/players/head_shot/${player.id}.jpg`
    const teamName = player.currentTeam?.name || 'Free Agent'

    await sql`
      INSERT INTO players (mlb_id, name, team, headshot_url)
      VALUES (${player.id}, ${player.fullName}, ${teamName}, ${headshotUrl})
      ON CONFLICT (mlb_id) DO UPDATE SET headshot_url = EXCLUDED.headshot_url, team = EXCLUDED.team
    `
    inserted++
  }

  return NextResponse.json({ message: 'Seeded', inserted })
}
