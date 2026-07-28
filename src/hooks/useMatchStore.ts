import { useCallback } from 'react'
import { nanoid } from 'nanoid'
import { useLocalStorage } from './useLocalStorage'
import type { Match, AppData } from '../types'

const STORAGE_KEY = 'kicker-data'

const initialData: AppData = {
  version: 1,
  players: [],
  matches: [],
}

export function useMatchStore() {
  const [data, setData] = useLocalStorage<AppData>(STORAGE_KEY, initialData)

  const addPlayer = useCallback((name: string) => {
    const trimmed = name.trim()
    setData(prev => ({
      ...prev,
      players: [
        ...prev.players,
        { id: nanoid(), name: trimmed, createdAt: new Date().toISOString() },
      ],
    }))
  }, [setData])

  const deletePlayer = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      players: prev.players.filter(p => p.id !== id),
    }))
  }, [setData])

  const addMatch = useCallback((match: Omit<Match, 'id'>) => {
    setData(prev => ({
      ...prev,
      matches: [...prev.matches, { ...match, id: nanoid() }],
    }))
  }, [setData])

  const deleteMatch = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      matches: prev.matches.filter(m => m.id !== id),
    }))
  }, [setData])

  const replaceAll = useCallback((incoming: AppData) => {
    setData(incoming)
  }, [setData])

  return {
    players: data.players,
    matches: data.matches,
    addPlayer,
    deletePlayer,
    addMatch,
    deleteMatch,
    replaceAll,
  }
}
