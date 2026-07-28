import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { getWinRateOverTime } from '@/lib/stats'
import type { Match } from '@/types'

interface WinRateChartProps {
  playerId: string
  matches: Match[]
}

export function WinRateChart({ playerId, matches }: WinRateChartProps) {
  const data = getWinRateOverTime(playerId, matches)

  if (!data.length) {
    return <div className="flex items-center justify-center h-40 text-sm text-muted-foreground">No matches yet</div>
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="winRateGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="matchIndex" tick={{ fontSize: 11 }} label={{ value: 'Match #', position: 'insideBottom', offset: -2, fontSize: 11 }} />
        <YAxis domain={[0, 100]} tickFormatter={v => `${v}%`} tick={{ fontSize: 11 }} />
        <Tooltip formatter={(v: number) => [`${v}%`, 'Win rate']} labelFormatter={v => `Match ${v}`} />
        <Area type="monotone" dataKey="winRate" stroke="#6366f1" fill="url(#winRateGrad)" strokeWidth={2} dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  )
}
