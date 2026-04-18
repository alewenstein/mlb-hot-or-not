'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

type Player = {
  id: number
  name: string
  team: string
  headshot_url: string
  elo: number
  wins: number
  losses: number
  games: number
}

function PlayerRow({ player, rank, type }: { player: Player; rank: number; type: 'hot' | 'not' }) {
  return (
    <div className="flex items-center gap-4 p-3 rounded-xl bg-gray-900 border border-gray-800">
      <span
        className={`text-xl font-bold w-8 text-center flex-shrink-0 ${
          type === 'hot' ? 'text-green-400' : 'text-red-400'
        }`}
      >
        {rank}
      </span>
      <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-800 flex-shrink-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={player.headshot_url}
          alt={player.name}
          className="w-full h-full object-cover object-top"
          onError={(e) => {
            e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(player.name)}&background=374151&color=9ca3af&size=48&bold=true`
          }}
        />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-semibold truncate">{player.name}</div>
        <div className="text-gray-400 text-xs truncate">{player.team}</div>
      </div>
      <div className="text-right flex-shrink-0">
        <div className="font-mono font-bold">{Math.round(player.elo)}</div>
        <div className="text-gray-500 text-xs">
          {player.wins}W {player.losses}L
        </div>
      </div>
    </div>
  )
}

export default function Leaderboard() {
  const [data, setData] = useState<{ hottest: Player[]; ugliest: Player[] } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/leaderboard')
      .then((r) => r.json())
      .then((d) => {
        setData(d)
        setLoading(false)
      })
  }, [])

  return (
    <main className="min-h-screen bg-gray-950 text-white p-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-8 pt-4">
        <h1 className="text-3xl font-bold">⚾ Leaderboard</h1>
        <Link href="/" className="text-green-400 hover:text-green-300 text-sm">
          ← Keep voting
        </Link>
      </div>

      {loading && (
        <div className="text-gray-500 animate-pulse text-center py-12">Loading...</div>
      )}

      {data && (
        <div className="flex flex-col gap-10">
          <section>
            <h2 className="text-xl font-bold text-green-400 mb-3">🔥 Top 9 Hottest</h2>
            {data.hottest.length === 0 ? (
              <p className="text-gray-500 text-sm">
                Not enough votes yet — players need at least 5 matchups to appear.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {data.hottest.map((p, i) => (
                  <PlayerRow key={p.id} player={p} rank={i + 1} type="hot" />
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="text-xl font-bold text-red-400 mb-3">🧊 Bottom 9 Ugliest</h2>
            {data.ugliest.length === 0 ? (
              <p className="text-gray-500 text-sm">
                Not enough votes yet — players need at least 5 matchups to appear.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {data.ugliest.map((p, i) => (
                  <PlayerRow key={p.id} player={p} rank={i + 1} type="not" />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  )
}
