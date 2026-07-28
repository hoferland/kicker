import { useState } from 'react'
import { useStore } from '@/context/StoreContext'
import { getRankedStats } from '@/lib/stats'
import { StreakBadge } from './StreakBadge'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

export function Leaderboard() {
  const { players, matches } = useStore()
  const [_v] = useState(0) // force re-render on window focus if needed

  if (!players.length) return null

  const { ranked, unranked } = getRankedStats(players, matches)

  return (
    <div className="rounded-xl border overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/40">
            <th className="px-4 py-3 text-left font-medium text-muted-foreground w-10">#</th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Player</th>
            <th className="px-4 py-3 text-right font-medium text-muted-foreground">W</th>
            <th className="px-4 py-3 text-right font-medium text-muted-foreground">L</th>
            <th className="px-4 py-3 text-right font-medium text-muted-foreground">Win%</th>
            <th className="px-4 py-3 text-right font-medium text-muted-foreground hidden sm:table-cell">Streak</th>
          </tr>
        </thead>
        <tbody>
          {ranked.map((s, i) => (
            <tr key={s.player.id} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
              <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{i + 1}</td>
              <td className="px-4 py-3 font-medium">
                {i === 0 && <span className="mr-1">🥇</span>}
                {i === 1 && <span className="mr-1">🥈</span>}
                {i === 2 && <span className="mr-1">🥉</span>}
                {s.player.name}
              </td>
              <td className="px-4 py-3 text-right text-emerald-700 font-medium">{s.wins}</td>
              <td className="px-4 py-3 text-right text-red-600 font-medium">{s.losses}</td>
              <td className="px-4 py-3 text-right font-semibold">{(s.winRate * 100).toFixed(0)}%</td>
              <td className="px-4 py-3 text-right hidden sm:table-cell">
                <StreakBadge streak={s.currentStreak} />
              </td>
            </tr>
          ))}

          {unranked.length > 0 && ranked.length > 0 && (
            <tr>
              <td colSpan={6}>
                <Separator />
                <p className="px-4 py-2 text-xs text-muted-foreground">Unranked (fewer than 3 matches)</p>
              </td>
            </tr>
          )}

          {unranked.map(s => (
            <tr key={s.player.id} className="border-b last:border-0 hover:bg-muted/20 transition-colors opacity-70">
              <td className="px-4 py-3 text-muted-foreground">—</td>
              <td className="px-4 py-3 font-medium">
                {s.player.name}
                <Badge variant="secondary" className="ml-2 text-[10px]">{s.played} played</Badge>
              </td>
              <td className="px-4 py-3 text-right text-emerald-700">{s.wins}</td>
              <td className="px-4 py-3 text-right text-red-600">{s.losses}</td>
              <td className="px-4 py-3 text-right text-muted-foreground">—</td>
              <td className="px-4 py-3 text-right hidden sm:table-cell">
                <StreakBadge streak={s.currentStreak} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
