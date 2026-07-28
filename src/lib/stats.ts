import type { Player, Match } from '../types'

export interface PlayerStats {
  player: Player
  wins: number
  losses: number
  played: number
  winRate: number
  currentStreak: number // positive = win streak, negative = loss streak
  avgScoreDiff: number
}

function isWinner(match: Match, playerId: string): boolean {
  const onA = match.teamA.includes(playerId)
  const onB = match.teamB.includes(playerId)
  if (!onA && !onB) return false
  return onA ? match.scoreA > match.scoreB : match.scoreB > match.scoreA
}

function isParticipant(match: Match, playerId: string): boolean {
  return match.teamA.includes(playerId) || match.teamB.includes(playerId)
}

export function getPlayerStats(player: Player, matches: Match[]): PlayerStats {
  const playerMatches = matches
    .filter(m => isParticipant(m, player.id))
    .sort((a, b) => a.date.localeCompare(b.date))

  let wins = 0
  let totalScoreDiff = 0

  for (const m of playerMatches) {
    const onA = m.teamA.includes(player.id)
    const myScore = onA ? m.scoreA : m.scoreB
    const theirScore = onA ? m.scoreB : m.scoreA
    if (myScore > theirScore) wins++
    totalScoreDiff += myScore - theirScore
  }

  const played = playerMatches.length
  const losses = played - wins
  const winRate = played > 0 ? wins / played : 0
  const avgScoreDiff = played > 0 ? totalScoreDiff / played : 0

  // current streak — iterate from most recent
  let streak = 0
  for (let i = playerMatches.length - 1; i >= 0; i--) {
    const won = isWinner(playerMatches[i], player.id)
    if (streak === 0) {
      streak = won ? 1 : -1
    } else if ((streak > 0 && won) || (streak < 0 && !won)) {
      streak += streak > 0 ? 1 : -1
    } else {
      break
    }
  }

  return { player, wins, losses, played, winRate, currentStreak: streak, avgScoreDiff }
}

export function getAllPlayerStats(players: Player[], matches: Match[]): PlayerStats[] {
  return players.map(p => getPlayerStats(p, matches))
}

export function getRankedStats(players: Player[], matches: Match[], minMatches = 3): {
  ranked: PlayerStats[]
  unranked: PlayerStats[]
} {
  const all = getAllPlayerStats(players, matches)
  const ranked = all
    .filter(s => s.played >= minMatches)
    .sort((a, b) => {
      if (b.winRate !== a.winRate) return b.winRate - a.winRate
      if (b.wins !== a.wins) return b.wins - a.wins
      return b.played - a.played
    })
  const unranked = all.filter(s => s.played < minMatches)
  return { ranked, unranked }
}

export interface WinRateDataPoint {
  matchIndex: number
  date: string
  winRate: number
  wins: number
  played: number
}

export function getWinRateOverTime(playerId: string, matches: Match[]): WinRateDataPoint[] {
  const playerMatches = matches
    .filter(m => isParticipant(m, playerId))
    .sort((a, b) => a.date.localeCompare(b.date))

  let wins = 0
  return playerMatches.map((m, i) => {
    if (isWinner(m, playerId)) wins++
    return {
      matchIndex: i + 1,
      date: m.date.slice(0, 10),
      winRate: parseFloat(((wins / (i + 1)) * 100).toFixed(1)),
      wins,
      played: i + 1,
    }
  })
}

export interface HeadToHeadResult {
  wins: number
  losses: number
  matches: Match[]
}

export function getHeadToHead(
  playerAId: string,
  playerBId: string,
  matches: Match[]
): HeadToHeadResult {
  const h2h = matches.filter(m => {
    const aOnA = m.teamA.includes(playerAId)
    const aOnB = m.teamB.includes(playerAId)
    const bOnA = m.teamA.includes(playerBId)
    const bOnB = m.teamB.includes(playerBId)
    // they must be on opposing teams
    return (aOnA && bOnB) || (aOnB && bOnA)
  }).sort((a, b) => b.date.localeCompare(a.date))

  let wins = 0
  for (const m of h2h) {
    if (isWinner(m, playerAId)) wins++
  }

  return { wins, losses: h2h.length - wins, matches: h2h }
}

export function getScoreDifferentials(players: Player[], matches: Match[]) {
  return players.map(p => {
    const stats = getPlayerStats(p, matches)
    return { name: p.name, avgDiff: parseFloat(stats.avgScoreDiff.toFixed(2)) }
  }).sort((a, b) => b.avgDiff - a.avgDiff)
}

export function getMostActivePlayer(players: Player[], matches: Match[]): Player | null {
  if (!players.length) return null
  const stats = getAllPlayerStats(players, matches)
  return stats.sort((a, b) => b.played - a.played)[0]?.player ?? null
}

export function getTopWinRatePlayer(players: Player[], matches: Match[], minMatches = 3): PlayerStats | null {
  const stats = getAllPlayerStats(players, matches).filter(s => s.played >= minMatches)
  if (!stats.length) return null
  return stats.sort((a, b) => b.winRate - a.winRate)[0]
}
