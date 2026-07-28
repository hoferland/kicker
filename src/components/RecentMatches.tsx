import { useState } from 'react'
import { useStore } from '@/context/StoreContext'
import { format } from 'date-fns'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

export function RecentMatches() {
  const { matches, players, deleteMatch } = useStore()
  const [pendingId, setPendingId] = useState<string | null>(null)

  const sorted = [...matches].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)

  function playerName(id: string) {
    return players.find(p => p.id === id)?.name ?? '(deleted)'
  }

  function teamLabel(ids: string[]) {
    return ids.map(playerName).join(' & ')
  }

  if (!sorted.length) return null

  return (
    <div className="space-y-2">
      {sorted.map(m => {
        const aWon = m.scoreA > m.scoreB
        return (
          <div key={m.id} className="flex items-center justify-between rounded-lg border px-4 py-3 text-sm">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={aWon ? 'font-semibold text-emerald-700' : 'text-muted-foreground'}>
                  {teamLabel(m.teamA)}
                </span>
                <span className="text-muted-foreground text-xs">vs</span>
                <span className={!aWon ? 'font-semibold text-emerald-700' : 'text-muted-foreground'}>
                  {teamLabel(m.teamB)}
                </span>
              </div>
              <div className="mt-0.5 text-xs text-muted-foreground">
                {m.scoreA} – {m.scoreB} · {format(new Date(m.date), 'MMM d, yyyy')}
              </div>
            </div>
            <AlertDialog open={pendingId === m.id} onOpenChange={open => !open && setPendingId(null)}>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" className="ml-2 h-7 w-7 shrink-0" onClick={() => setPendingId(m.id)}>
                  <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete match?</AlertDialogTitle>
                  <AlertDialogDescription>This will permanently remove the match record.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    onClick={() => { deleteMatch(m.id); setPendingId(null) }}
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )
      })}
    </div>
  )
}
