import { useState } from 'react'
import { useStore } from '@/context/StoreContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'

export function PlayerForm() {
  const { players, addPlayer } = useStore()
  const { toast } = useToast()
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) { setError('Name is required'); return }
    const exists = players.some(p => p.name.toLowerCase() === trimmed.toLowerCase())
    if (exists) { setError('A player with this name already exists'); return }
    addPlayer(trimmed)
    setName('')
    setError('')
    toast({ title: `${trimmed} added!` })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="player-name">Player name</Label>
        <div className="flex gap-2">
          <Input
            id="player-name"
            placeholder="e.g. Alex"
            value={name}
            onChange={e => { setName(e.target.value); setError('') }}
            className="flex-1"
          />
          <Button type="submit">Add</Button>
        </div>
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>
    </form>
  )
}
