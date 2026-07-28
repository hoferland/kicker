import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { getScoreDifferentials } from '@/lib/stats'
import type { Player, Match } from '@/types'

interface ScoreDifferentialChartProps {
  players: Player[]
  matches: Match[]
}

export function ScoreDifferentialChart({ players, matches }: ScoreDifferentialChartProps) {
  const data = getScoreDifferentials(players, matches)

  if (!data.length) {
    return <div className="flex items-center justify-center h-40 text-sm text-muted-foreground">No matches yet</div>
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
        <YAxis tickFormatter={v => (v > 0 ? `+${v}` : `${v}`)} tick={{ fontSize: 11 }} />
        <Tooltip formatter={(v: number) => [v > 0 ? `+${v}` : `${v}`, 'Avg score diff']} />
        <Bar dataKey="avgDiff" radius={[4, 4, 0, 0]}>
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.avgDiff >= 0 ? '#10b981' : '#ef4444'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
