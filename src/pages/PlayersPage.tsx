import { PlayerForm } from '@/components/PlayerForm'
import { PlayerList } from '@/components/PlayerList'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function PlayersPage() {
  return (
    <div className="max-w-xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add Player</CardTitle>
        </CardHeader>
        <CardContent>
          <PlayerForm />
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">All Players</h2>
        <PlayerList />
      </div>
    </div>
  )
}
