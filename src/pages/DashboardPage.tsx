import { useStore } from '@/context/StoreContext'
import { Leaderboard } from '@/components/Leaderboard'
import { StatCard } from '@/components/StatCard'
import { RecentMatches } from '@/components/RecentMatches'
import { getMostActivePlayer, getTopWinRatePlayer } from '@/lib/stats'
import { Trophy, Activity, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export function DashboardPage() {
  const { players, matches } = useStore()
  const mostActive = getMostActivePlayer(players, matches)
  const topWinRate = getTopWinRatePlayer(players, matches)

  const isEmpty = !players.length && !matches.length

  if (isEmpty) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center space-y-4">
        <div className="text-5xl">⚽</div>
        <h2 className="text-xl font-semibold">Welcome to Kicker Analytics</h2>
        <p className="text-sm text-muted-foreground max-w-xs">
          Track your office foosball matches, leaderboard, and stats — all in your browser.
        </p>
        <Button asChild>
          <Link to="/players">Add players to get started</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <StatCard
          label="Total matches"
          value={matches.length}
          icon={<Activity className="h-4 w-4" />}
        />
        <StatCard
          label="Most active"
          value={mostActive?.name ?? '—'}
          icon={<Zap className="h-4 w-4" />}
        />
        <StatCard
          label="Top win rate"
          value={topWinRate ? `${(topWinRate.winRate * 100).toFixed(0)}%` : '—'}
          sub={topWinRate?.player.name}
          icon={<Trophy className="h-4 w-4" />}
          className="col-span-2 sm:col-span-1"
        />
      </div>

      {/* Leaderboard */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Leaderboard</h2>
        {players.length === 0
          ? <p className="text-sm text-muted-foreground">No players yet.</p>
          : <Leaderboard />
        }
      </div>

      {/* Recent matches */}
      {matches.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Recent matches</h2>
          <RecentMatches />
        </div>
      )}
    </div>
  )
}
