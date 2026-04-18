'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'

type Player = {
  id: number
  name: string
  team: string
  headshot_url: string
  elo: number
  position: string
}

const POSITION_LABELS: Record<string, string> = {
  P: 'Pitcher',
  C: 'Catcher',
  '1B': 'First Baseman',
  '2B': 'Second Baseman',
  '3B': 'Third Baseman',
  SS: 'Shortstop',
  OF: 'Outfielder',
  DH: 'Designated Hitter',
}

export default function Home() {
  const [players, setPlayers] = useState<Player[] | null>(null)
  const [position, setPosition] = useState<string>('')
  const [hottestId, setHottestId] = useState<number | null>(null)
  const [ugliestId, setUgliestId] = useState<number | null>(null)
  const [voteCount, setVoteCount] = useState(0)
  const [loading, setLoading] = useState(true)

  const fetchPair = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/pair')
    const data = await res.json()
    setPlayers(data.players)
    setPosition(data.position)
    setHottestId(null)
    setUgliestId(null)
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchPair()
  }, [fetchPair])

  async function submitVote(bestId: number, worstId: number, mid1Id: number, mid2Id: number) {
    setVoteCount((c) => c + 1)
    await fetch('/api/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bestId, worstId, mid1Id, mid2Id }),
    })
    setTimeout(fetchPair, 700)
  }

  function handleClick(playerId: number) {
    if (!players) return

    if (hottestId === null) {
      setHottestId(playerId)
    } else if (hottestId !== playerId && ugliestId === null) {
      setUgliestId(playerId)
      const [mid1, mid2] = players.filter((p) => p.id !== hottestId && p.id !== playerId)
      submitVote(hottestId, playerId, mid1.id, mid2.id)
    }
  }

  const step = hottestId === null ? 'hottest' : 'ugliest'
  const posLabel = POSITION_LABELS[position] ?? position

  return (
    <main className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-4 gap-6">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight">⚾ Hot or Not</h1>
        <p className="text-gray-400 mt-1">MLB Edition</p>
      </div>

      {loading && !players && (
        <div className="text-gray-500 text-lg animate-pulse">Loading...</div>
      )}

      {players && players.length === 4 && (
        <>
          <div className="text-center">
            <p className="text-lg font-semibold">
              {step === 'hottest' ? '🔥 Who is the hottest' : '🧊 Now who is the ugliest'}{' '}
              <span className="text-green-400">{posLabel}</span>?
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 w-full max-w-xl">
            {players.map((player) => {
              const isHottest = hottestId === player.id
              const isUgliest = ugliestId === player.id
              const isDisabled = isHottest && step === 'ugliest'
              const isDimmed = isDisabled || (ugliestId !== null && !isHottest && !isUgliest)

              return (
                <button
                  key={player.id}
                  onClick={() => handleClick(player.id)}
                  disabled={isDisabled || ugliestId !== null}
                  className={[
                    'flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all duration-300',
                    !hottestId && !ugliestId
                      ? 'bg-gray-900 border-gray-700 hover:border-green-400 hover:scale-[1.02] cursor-pointer'
                      : '',
                    step === 'ugliest' && !isHottest && !ugliestId
                      ? 'bg-gray-900 border-gray-700 hover:border-red-400 hover:scale-[1.02] cursor-pointer'
                      : '',
                    isHottest ? 'border-green-400 bg-green-950/40' : '',
                    isUgliest ? 'border-red-400 bg-red-950/40' : '',
                    isDimmed ? 'opacity-30 cursor-default' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-800 flex-shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={player.headshot_url}
                      alt={player.name}
                      className="w-full h-full object-cover object-center"
                      onError={(e) => {
                        e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(player.name)}&background=374151&color=9ca3af&size=128&bold=true`
                      }}
                    />
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-sm leading-tight">{player.name}</div>
                    <div className="text-gray-400 text-xs mt-0.5">{player.team}</div>
                  </div>
                  {isHottest && <div className="text-green-400 font-bold text-xs tracking-wide">🔥 HOTTEST</div>}
                  {isUgliest && <div className="text-red-400 font-bold text-xs tracking-wide">🧊 UGLIEST</div>}
                </button>
              )
            })}
          </div>
        </>
      )}

      <div className="flex flex-col items-center gap-2 text-sm text-gray-500">
        <span>{voteCount} vote{voteCount !== 1 ? 's' : ''} this session</span>
        <Link href="/leaderboard" className="text-green-400 hover:text-green-300 underline underline-offset-2">
          View Leaderboard →
        </Link>
      </div>
    </main>
  )
}
