import { useState, useEffect, useCallback } from 'react'
import { nanoid } from 'nanoid'
import { supabase } from '@/lib/supabase'
import type { Match, Player, AppData } from '../types'

export function useMatchStore() {
  const [players, setPlayers] = useState<Player[]>([])
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [{ data: playerRows }, { data: matchRows }] = await Promise.all([
        supabase.from('players').select('*').order('created_at'),
        supabase.from('matches').select('*').order('date'),
      ])
      setPlayers(
        (playerRows ?? []).map(r => ({ id: r.id, name: r.name, createdAt: r.created_at }))
      )
      setMatches(
        (matchRows ?? []).map(r => ({
          id: r.id,
          date: r.date,
          teamA: r.team_a,
          teamB: r.team_b,
          scoreA: r.score_a,
          scoreB: r.score_b,
        }))
      )
      setLoading(false)
    }
    load()
  }, [])

  const addPlayer = useCallback(async (name: string) => {
    const trimmed = name.trim()
    const newPlayer: Player = { id: nanoid(), name: trimmed, createdAt: new Date().toISOString() }
    await supabase.from('players').insert({ id: newPlayer.id, name: newPlayer.name, created_at: newPlayer.createdAt })
    setPlayers(prev => [...prev, newPlayer])
  }, [])

  const deletePlayer = useCallback(async (id: string) => {
    await supabase.from('players').delete().eq('id', id)
    setPlayers(prev => prev.filter(p => p.id !== id))
  }, [])

  const addMatch = useCallback(async (match: Omit<Match, 'id'>) => {
    const newMatch: Match = { ...match, id: nanoid() }
    await supabase.from('matches').insert({
      id: newMatch.id,
      date: newMatch.date,
      team_a: newMatch.teamA,
      team_b: newMatch.teamB,
      score_a: newMatch.scoreA,
      score_b: newMatch.scoreB,
    })
    setMatches(prev => [...prev, newMatch])
  }, [])

  const deleteMatch = useCallback(async (id: string) => {
    await supabase.from('matches').delete().eq('id', id)
    setMatches(prev => prev.filter(m => m.id !== id))
  }, [])

  const replaceAll = useCallback(async (incoming: AppData) => {
    await Promise.all([
      supabase.from('matches').delete().neq('id', ''),
      supabase.from('players').delete().neq('id', ''),
    ])
    if (incoming.players.length) {
      await supabase.from('players').insert(
        incoming.players.map(p => ({ id: p.id, name: p.name, created_at: p.createdAt }))
      )
    }
    if (incoming.matches.length) {
      await supabase.from('matches').insert(
        incoming.matches.map(m => ({
          id: m.id, date: m.date,
          team_a: m.teamA, team_b: m.teamB,
          score_a: m.scoreA, score_b: m.scoreB,
        }))
      )
    }
    setPlayers(incoming.players)
    setMatches(incoming.matches)
  }, [])

  return { players, matches, loading, addPlayer, deletePlayer, addMatch, deleteMatch, replaceAll }
}
