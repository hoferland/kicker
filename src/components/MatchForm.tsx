import { useState } from 'react'
import { useStore } from '@/context/StoreContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { format } from 'date-fns'

type Mode = '1v1' | '1v2' | '2v2'

interface TeamState {
  a1: string; a2: string; b1: string; b2: string
}

const emptyTeams: TeamState = { a1: '', a2: '', b1: '', b2: '' }

function PlayerSelect({
  label,
  value,
  onChange,
  excluded,
  players,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  excluded: string[]
  players: { id: string; name: string }[]
}) {
  const available = players.filter(p => !excluded.includes(p.id) || p.id === value)
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue placeholder="Select player" />
        </SelectTrigger>
        <SelectContent>
          {available.map(p => (
            <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export function MatchForm() {
  const { players, addMatch } = useStore()
  const { toast } = useToast()

  const [mode, setMode] = useState<Mode>('1v1')
  const [teams, setTeams] = useState<TeamState>(emptyTeams)
  const [scoreA, setScoreA] = useState('')
  const [scoreB, setScoreB] = useState('')
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [errors, setErrors] = useState<Record<string, string>>({})

  const minRequired: Record<Mode, number> = { '1v1': 2, '1v2': 3, '2v2': 4 }
  const hasEnough = players.length >= minRequired[mode]

  function set(field: keyof TeamState) {
    return (v: string) => setTeams(prev => ({ ...prev, [field]: v }))
  }

  const selectedIds = mode === '1v1'
    ? [teams.a1, teams.b1].filter(Boolean)
    : mode === '1v2'
    ? [teams.a1, teams.b1, teams.b2].filter(Boolean)
    : [teams.a1, teams.a2, teams.b1, teams.b2].filter(Boolean)

  function validate() {
    const errs: Record<string, string> = {}
    const sa = parseInt(scoreA)
    const sb = parseInt(scoreB)

    if (!teams.a1) errs.a1 = 'Required'
    if (!teams.b1) errs.b1 = 'Required'
    if (mode === '2v2') {
      if (!teams.a2) errs.a2 = 'Required'
      if (!teams.b2) errs.b2 = 'Required'
    }
    if (mode === '1v2') {
      if (!teams.b2) errs.b2 = 'Required'
    }
    if (scoreA === '') errs.scoreA = 'Required'
    else if (isNaN(sa) || sa < 0) errs.scoreA = 'Must be ≥ 0'
    if (scoreB === '') errs.scoreB = 'Required'
    else if (isNaN(sb) || sb < 0) errs.scoreB = 'Must be ≥ 0'
    if (!isNaN(sa) && !isNaN(sb) && sa === sb) errs.scoreA = 'Scores must differ (no ties)'

    // check unique players across teams
    const allIds = mode === '1v1'
      ? [teams.a1, teams.b1]
      : mode === '1v2'
      ? [teams.a1, teams.b1, teams.b2]
      : [teams.a1, teams.a2, teams.b1, teams.b2]
    const uniqueIds = new Set(allIds.filter(Boolean))
    if (allIds.filter(Boolean).length !== uniqueIds.size) errs.teams = 'Same player selected on both teams'

    return errs
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    const teamA = mode === '2v2' ? [teams.a1, teams.a2] : [teams.a1]
    const teamB = mode === '1v1' ? [teams.b1] : [teams.b1, teams.b2]
    addMatch({ date, teamA, teamB, scoreA: parseInt(scoreA), scoreB: parseInt(scoreB) })
    setTeams(emptyTeams)
    setScoreA('')
    setScoreB('')
    setErrors({})
    toast({ title: 'Match recorded!' })
  }

  if (!hasEnough) {
    return (
      <p className="text-sm text-muted-foreground py-4 text-center">
        You need at least {minRequired[mode]} players to log a {mode} match. Add players first.
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Mode toggle */}
      <div className="space-y-1.5">
        <Label>Match type</Label>
        <div className="flex gap-2">
          {(['1v1', '1v2', '2v2'] as Mode[]).map(m => (
            <Button
              key={m}
              type="button"
              variant={mode === m ? 'default' : 'outline'}
              size="sm"
              onClick={() => { setMode(m); setTeams(emptyTeams); setErrors({}) }}
            >
              {m}
            </Button>
          ))}
        </div>
      </div>

      {errors.teams && <p className="text-xs text-destructive">{errors.teams}</p>}

      {/* Teams */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Team A{mode === '1v2' ? ' · solo' : ''}
          </p>
          <PlayerSelect label="Player 1" value={teams.a1} onChange={set('a1')}
            excluded={selectedIds.filter(id => id !== teams.a1)} players={players} />
          {errors.a1 && <p className="text-xs text-destructive -mt-2">{errors.a1}</p>}
          {mode === '2v2' && (
            <>
              <PlayerSelect label="Player 2" value={teams.a2} onChange={set('a2')}
                excluded={selectedIds.filter(id => id !== teams.a2)} players={players} />
              {errors.a2 && <p className="text-xs text-destructive -mt-2">{errors.a2}</p>}
            </>
          )}
        </div>
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Team B{mode === '1v2' ? ' · duo' : ''}
          </p>
          <PlayerSelect label="Player 1" value={teams.b1} onChange={set('b1')}
            excluded={selectedIds.filter(id => id !== teams.b1)} players={players} />
          {errors.b1 && <p className="text-xs text-destructive -mt-2">{errors.b1}</p>}
          {(mode === '2v2' || mode === '1v2') && (
            <>
              <PlayerSelect label="Player 2" value={teams.b2} onChange={set('b2')}
                excluded={selectedIds.filter(id => id !== teams.b2)} players={players} />
              {errors.b2 && <p className="text-xs text-destructive -mt-2">{errors.b2}</p>}
            </>
          )}
        </div>
      </div>

      {/* Scores */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Score A</Label>
          <Input type="number" min="0" value={scoreA}
            onChange={e => { setScoreA(e.target.value); setErrors(prev => ({ ...prev, scoreA: '' })) }} />
          {errors.scoreA && <p className="text-xs text-destructive">{errors.scoreA}</p>}
        </div>
        <div className="space-y-1.5">
          <Label>Score B</Label>
          <Input type="number" min="0" value={scoreB}
            onChange={e => { setScoreB(e.target.value); setErrors(prev => ({ ...prev, scoreB: '' })) }} />
          {errors.scoreB && <p className="text-xs text-destructive">{errors.scoreB}</p>}
        </div>
      </div>

      {/* Date */}
      <div className="space-y-1.5">
        <Label>Date</Label>
        <Input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-44" />
      </div>

      <Button type="submit" className="w-full">Save match</Button>
    </form>
  )
}
