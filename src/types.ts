export interface Player {
  id: string
  name: string
  createdAt: string
}

export interface Match {
  id: string
  date: string
  teamA: string[]
  teamB: string[]
  scoreA: number
  scoreB: number
}

export interface AppData {
  version: 1
  players: Player[]
  matches: Match[]
}
