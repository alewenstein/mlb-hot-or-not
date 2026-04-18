'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'

type Player = {
  id: number
  name: string
  team: string
  headshot_url: string
  elo: number
}

export default function Home() {
  const [pair, setPair] = useState<Player[] | null>(null)
  const [voted, setVoted] = useState<number | null>(null)
  const [voteCount, setVoteCount] = useState(0)
  const [loading, setLoading] = useState(true)

  const fetchPair = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/pair')
    const data = await res.json()
    setPair(data)
    setVoted(null)
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchPair()
  }, [fetchPair])

  async function vote(winnerId: number, loserId: number) {
    if (voted) return
    setVoted(winnerId)
    setVoteCount((c) => c + 1)
    await fetch('/api/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ winnerId, loserId }),
    })
    setTimeout(fetchPair, 800)
  }

  return (
    <main className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-4 gap-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight">⚾ Hot or Not</h1>
        <p className="text-gray-400 mt-1">MLB Edition — tap the hotter player</p>
      </div>

      {loading && !pair && (
        <div className="text-gray-500 text-lg animate-pulse">Loading...</div>
      )}

      {pair && pair.length === 2 && (
        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-2xl">
          {pair.map((player) => {
            const otherId = pair.find((p) => p.id !== player.id)!.id
            const isWinner = voted === player.id
            const isLoser = voted !== null && voted !== player.id

            return (
              <button
                key={player.id}
                onClick={() => vote(player.id, otherId)}
                disabled={!!voted}
                className={[
                  'flex-1 flex flex-col items-center gap-4 p-6 rounded-2xl border-2 transition-all duration-300',
                  !voted
                    ? 'bg-gray-900 border-gray-700 hover:border-green-400 hover:scale-[1.02] cursor-pointer'
                    : 'cursor-default bg-gray-900',
                  isWinner ? 'border-green-400 bg-green-950/40 scale-[1.02]' : '',
                  isLoser ? 'border-gray-800 opacity-40' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <div className="w-44 h-44 rounded-full overflow-hidden bg-gray-800 flex-shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={player.headshot_url}
                    alt={player.name}
                    className="w-full h-full object-cover object-center"
                    onError={(e) => {
                      e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(player.name)}&background=374151&color=9ca3af&size=176&bold=true`
                    }}
                  />
                </div>
                <div className="text-center">
                  <div className="font-semibold text-lg leading-tight">{player.name}</div>
                  <div className="text-gray-400 text-sm mt-1">{player.team}</div>
                </div>
                {isWinner && (
                  <div className="text-green-400 font-bold text-sm tracking-wide">🔥 HOTTER</div>
                )}
              </button>
            )
          })}
        </div>
      )}

      <div className="flex flex-col items-center gap-2 text-sm text-gray-500">
        <span>
          {voteCount} vote{voteCount !== 1 ? 's' : ''} this session
        </span>
        <Link href="/leaderboard" className="text-green-400 hover:text-green-300 underline underline-offset-2">
          View Leaderboard →
        </Link>
      </div>
    </main>
  )
}
