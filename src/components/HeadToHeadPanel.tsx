import { useState } from 'react'
import { useStore } from '@/context/StoreContext'
import { getHeadToHead } from '@/lib/stats'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { format } from 'date-fns'

export function HeadToHeadPanel() {
  const { players, matches } = useStore()
  const [playerA, setPlayerA] = useState('')
  const [playerB, setPlayerB] = useState('')

  const h2h = playerA && playerB ? getHeadToHead(playerA, playerB, matches) : null
  const pA = players.find(p => p.id === playerA)
  const pB = players.find(p => p.id === playerB)

  function playerName(id: string) {
    return players.find(p => p.id === id)?.name ?? '(deleted)'
  }

  function teamLabel(ids: string[]) {
    return ids.map(playerName).join(' & ')
  }

  if (players.length < 2) {
    return <p className="text-sm text-muted-foreground">Need at least 2 players to compare.</p>
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Player A</Label>
          <Select value={playerA} onValueChange={v => { setPlayerA(v); if (v === playerB) setPlayerB('') }}>
            <SelectTrigger><SelectValue placeholder="Select player" /></SelectTrigger>
            <SelectContent>
              {players.filter(p => p.id !== playerB).map(p => (
                <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Player B</Label>
          <Select value={playerB} onValueChange={v => { setPlayerB(v); if (v === playerA) setPlayerA('') }}>
            <SelectTrigger><SelectValue placeholder="Select player" /></SelectTrigger>
            <SelectContent>
              {players.filter(p => p.id !== playerA).map(p => (
                <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {h2h && pA && pB && (
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-6 py-4 rounded-lg border bg-muted/30">
            <div className="text-center">
              <p className="text-3xl font-bold text-emerald-700">{h2h.wins}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{pA.name}</p>
            </div>
            <div className="text-center text-muted-foreground text-sm">vs</div>
            <div className="text-center">
              <p className="text-3xl font-bold text-red-600">{h2h.losses}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{pB.name}</p>
            </div>
          </div>

          {h2h.matches.length === 0 && (
            <p className="text-sm text-muted-foreground text-center">No head-to-head matches yet.</p>
          )}

          <div className="space-y-2">
            {h2h.matches.slice(0, 5).map(m => {
              const aWon = m.teamA.includes(playerA) ? m.scoreA > m.scoreB : m.scoreB > m.scoreA
              return (
                <div key={m.id} className="flex items-center justify-between rounded-lg border px-4 py-3 text-sm">
                  <div>
                    <div className="flex gap-2 flex-wrap items-center">
                      <span className={aWon ? 'font-semibold text-emerald-700' : 'text-muted-foreground'}>
                        {teamLabel(m.teamA)}
                      </span>
                      <span className="text-xs text-muted-foreground">vs</span>
                      <span className={!aWon ? 'font-semibold text-emerald-700' : 'text-muted-foreground'}>
                        {teamLabel(m.teamB)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{format(new Date(m.date), 'MMM d, yyyy')}</p>
                  </div>
                  <div className="font-mono text-sm font-semibold">
                    {m.scoreA} – {m.scoreB}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {(!playerA || !playerB) && (
        <p className="text-sm text-muted-foreground text-center py-4">Select two players to compare.</p>
      )}
    </div>
  )
}
