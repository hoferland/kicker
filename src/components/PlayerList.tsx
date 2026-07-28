import { useState } from 'react'
import { useStore } from '@/context/StoreContext'
import { getAllPlayerStats } from '@/lib/stats'
import { Button } from '@/components/ui/button'
import { Trash2 } from 'lucide-react'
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

export function PlayerList() {
  const { players, matches, deletePlayer } = useStore()
  const [pendingId, setPendingId] = useState<string | null>(null)

  const stats = getAllPlayerStats(players, matches)

  if (!players.length) {
    return <p className="text-sm text-muted-foreground py-4 text-center">No players yet. Add one above.</p>
  }

  return (
    <div className="rounded-xl border overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/40">
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Name</th>
            <th className="px-4 py-3 text-right font-medium text-muted-foreground">Matches</th>
            <th className="px-4 py-3 text-right font-medium text-muted-foreground hidden sm:table-cell">Win%</th>
            <th className="px-4 py-3 w-12"></th>
          </tr>
        </thead>
        <tbody>
          {players.map(p => {
            const s = stats.find(st => st.player.id === p.id)
            return (
              <tr key={p.id} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
                <td className="px-4 py-3 font-medium">{p.name}</td>
                <td className="px-4 py-3 text-right text-muted-foreground">{s?.played ?? 0}</td>
                <td className="px-4 py-3 text-right text-muted-foreground hidden sm:table-cell">
                  {s && s.played > 0 ? `${(s.winRate * 100).toFixed(0)}%` : '—'}
                </td>
                <td className="px-4 py-3 text-right">
                  <AlertDialog open={pendingId === p.id} onOpenChange={open => !open && setPendingId(null)}>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setPendingId(p.id)}>
                        <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete {p.name}?</AlertDialogTitle>
                        <AlertDialogDescription>
                          The player will be removed. Their match records are kept and will show as "(deleted)".
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          onClick={() => { deletePlayer(p.id); setPendingId(null) }}
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
