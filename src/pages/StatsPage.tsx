import { useState } from 'react'
import { useStore } from '@/context/StoreContext'
import { WinRateChart } from '@/components/charts/WinRateChart'
import { ScoreDifferentialChart } from '@/components/charts/ScoreDifferentialChart'
import { HeadToHeadPanel } from '@/components/HeadToHeadPanel'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'

export function StatsPage() {
  const { players, matches } = useStore()
  const [selectedPlayer, setSelectedPlayer] = useState('')

  if (!players.length) {
    return (
      <p className="text-sm text-muted-foreground text-center py-12">
        Add players and log matches to see stats.
      </p>
    )
  }

  return (
    <div className="space-y-6">
      {/* Win rate chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Win Rate Over Time</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5 max-w-xs">
            <Label>Player</Label>
            <Select value={selectedPlayer} onValueChange={setSelectedPlayer}>
              <SelectTrigger>
                <SelectValue placeholder="Select player" />
              </SelectTrigger>
              <SelectContent>
                {players.map(p => (
                  <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {selectedPlayer
            ? <WinRateChart playerId={selectedPlayer} matches={matches} />
            : <p className="text-sm text-muted-foreground py-4 text-center">Select a player above.</p>
          }
        </CardContent>
      </Card>

      {/* Score differential */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Avg Score Differential</CardTitle>
        </CardHeader>
        <CardContent>
          <ScoreDifferentialChart players={players} matches={matches} />
        </CardContent>
      </Card>

      {/* Head to head */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Head to Head</CardTitle>
        </CardHeader>
        <CardContent>
          <HeadToHeadPanel />
        </CardContent>
      </Card>
    </div>
  )
}
