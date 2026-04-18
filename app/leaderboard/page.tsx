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
  position: string
}

type PositionData = { hottest: Player[]; ugliest: Player[] }
type LeaderboardData = Record<string, PositionData>

const POSITION_LABELS: Record<string, string> = {
  C: 'Catchers',
  '1B': 'First Base',
  '2B': 'Second Base',
  '3B': 'Third Base',
  SS: 'Shortstops',
  OF: 'Outfielders',
  P: 'Pitchers',
  DH: 'DH',
}

function PlayerRow({ player, rank, type }: { player: Player; rank: number; type: 'hot' | 'not' }) {
  return (
    <div className="flex items-center gap-4 p-3 rounded-xl bg-gray-900 border border-gray-800">
      <span className={`text-xl font-bold w-8 text-center flex-shrink-0 ${type === 'hot' ? 'text-green-400' : 'text-red-400'}`}>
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
        <div className="text-gray-500 text-xs">{player.wins}W {player.losses}L</div>
      </div>
    </div>
  )
}

export default function Leaderboard() {
  const [data, setData] = useState<LeaderboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<string>('')

  useEffect(() => {
    fetch('/api/leaderboard')
      .then((r) => r.json())
      .then((d: LeaderboardData) => {
        setData(d)
        const tabs = Object.keys(d)
        if (tabs.length > 0) setActiveTab(tabs[0])
        setLoading(false)
      })
  }, [])

  const tabs = data ? Object.keys(data) : []
  const current = data && activeTab ? data[activeTab] : null

  return (
    <main className="min-h-screen bg-gray-950 text-white p-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6 pt-4">
        <h1 className="text-3xl font-bold">⚾ Leaderboard</h1>
        <Link href="/" className="text-green-400 hover:text-green-300 text-sm">← Keep voting</Link>
      </div>

      {loading && <div className="text-gray-500 animate-pulse text-center py-12">Loading...</div>}

      {!loading && tabs.length === 0 && (
        <p className="text-gray-500 text-center py-12">
          No results yet — players need at least 3 matchups to appear.
        </p>
      )}

      {tabs.length > 0 && (
        <>
          <div className="flex gap-2 flex-wrap mb-6">
            {tabs.map((pos) => (
              <button
                key={pos}
                onClick={() => setActiveTab(pos)}
                className={[
                  'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                  activeTab === pos
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700',
                ].join(' ')}
              >
                {pos}
              </button>
            ))}
          </div>

          {current && (
            <div className="flex flex-col gap-10">
              <section>
                <h2 className="text-xl font-bold text-green-400 mb-3">
                  🔥 Hottest {POSITION_LABELS[activeTab] ?? activeTab}
                </h2>
                {current.hottest.length === 0 ? (
                  <p className="text-gray-500 text-sm">Not enough votes yet.</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {current.hottest.map((p, i) => <PlayerRow key={p.id} player={p} rank={i + 1} type="hot" />)}
                  </div>
                )}
              </section>

              <section>
                <h2 className="text-xl font-bold text-red-400 mb-3">
                  🧊 Ugliest {POSITION_LABELS[activeTab] ?? activeTab}
                </h2>
                {current.ugliest.length === 0 ? (
                  <p className="text-gray-500 text-sm">Not enough votes yet.</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {current.ugliest.map((p, i) => <PlayerRow key={p.id} player={p} rank={i + 1} type="not" />)}
                  </div>
                )}
              </section>
            </div>
          )}
        </>
      )}
    </main>
  )
}
