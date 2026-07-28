---
title: Kicker Match Analytics Dashboard
type: feat
status: active
date: 2026-07-14
---

# Kicker Match Analytics Dashboard

## Overview

Build a clean, standalone analytics web application for tracking foosball (kicker) match results among office colleagues. The app lets users register players, enter match scores, and view rich statistics — win rates, leaderboards, head-to-head records, and streaks — in a polished Notion/Apple-inspired interface.

The app is a single-device, browser-local tool (no backend). All data persists in `localStorage`. A JSON export button protects against accidental data loss.

---

## Problem Statement / Motivation

Office kicker tables are a social fixture, but match history is typically tracked in chat messages, whiteboards, or not at all. This creates a dead-end for friendly competition: there's no leaderboard, no historical record, no sense of improvement over time. A lightweight, beautiful analytics tool turns ad-hoc games into a shared narrative.

---

## Proposed Solution

A React + Vite single-page application with:

- **Players view** — register and manage players
- **Match entry form** — log 1v1 or 2v2 results with scores
- **Dashboard / Leaderboard** — ranked player table with win rates and streaks
- **Stats view** — per-player charts (win rate over time, score differential)
- **Head-to-head view** — compare any two players directly

Stack: `React 18 + Vite + TypeScript + TailwindCSS + shadcn/ui + Recharts + localStorage + nanoid`

---

## Technical Approach

### Architecture

```
Single-Page App (Vite + React + TypeScript)
  └── No backend — localStorage for all persistence
  └── All stats are pure derived functions over the stored data
  └── shadcn/ui + Tailwind for design system
  └── Recharts for all data visualizations
  └── React Router v6 for navigation (4 routes)
```

### Data Model

```ts
// types.ts
interface Player {
  id: string          // nanoid()
  name: string
  createdAt: string   // ISO 8601
}

interface Match {
  id: string          // nanoid()
  date: string        // ISO 8601 — defaults to now, user can backdate
  teamA: string[]     // 1 or 2 player IDs
  teamB: string[]     // 1 or 2 player IDs
  scoreA: number      // non-negative integer
  scoreB: number      // non-negative integer, must differ from scoreA
}

interface AppData {
  players: Player[]
  matches: Match[]
}
```

**Constraints encoded at write time:**
- `scoreA !== scoreB` (no ties permitted — kicker always has a winner)
- No player ID may appear in both `teamA` and `teamB` for the same match
- No duplicate player IDs within `teamA` or `teamB`
- Minimum 2 distinct players required for 1v1; minimum 4 for 2v2 (with no overlaps)

### Leaderboard Ranking Algorithm

Players ranked by **win rate**, minimum **3 matches** to qualify for ranked list. Players with fewer than 3 matches appear in an unranked section below.

```
rank = wins / (wins + losses)
wins = matches where player's team score > opponent's team score
```

Tiebreaker: total wins (descending), then total matches played (descending).

### Stats / Analytics

Pure functions over `Match[]` and `Player[]` — no derived state stored:

| Metric | Formula |
|--------|---------|
| Win rate | `wins / played` |
| Current streak | Consecutive W or L from most recent match |
| Score differential | `avg(ownScore - opponentScore)` across all matches |
| Head-to-head | Filtered to matches where both players were on opposing teams |
| Win rate over time | Cumulative win rate after each match, ordered by date |

### Information Architecture

```
Tab bar (persistent):
  🏠 Dashboard     — leaderboard + quick stats cards
  ➕ New Match     — match entry form
  📊 Stats         — per-player and H2H charts
  👥 Players       — player management
```

### Route Structure (React Router v6)

```
/            → Dashboard (leaderboard, stat cards, recent matches)
/new-match   → Match entry form
/stats       → Charts view (player selector, H2H selector)
/players     → Player management
```

---

## Implementation Phases

### Phase 1: Foundation (Data layer + scaffolding)

**Deliverables:**
- Vite + React + TypeScript project initialized
- TailwindCSS + shadcn/ui configured (zinc palette, Inter font)
- `types.ts` — all data interfaces
- `hooks/useLocalStorage.ts` — generic hook
- `hooks/useMatchStore.ts` — CRUD for players and matches
- `lib/stats.ts` — all pure stat functions
- `lib/export.ts` — JSON export/import
- React Router v6 with 4 shell routes

**Success criteria:**
- `npm run dev` shows a working shell with navigation
- localStorage persists across page refreshes
- Stats functions covered with inline unit tests or Vitest

### Phase 2: Core UI — Match Entry & Player Management

**Deliverables:**
- `PlayerForm.tsx` — add player (name, submit, validation)
- `PlayerList.tsx` — list all players with match count
- `MatchForm.tsx` — 1v1/2v2 toggle, team player selectors, score inputs, date picker
  - Validation: no same player on both teams, no ties, no duplicate selection
  - Player dropdowns filter out already-selected players
  - Disabled state when < 2 players exist

**Files:**
- `src/components/PlayerForm.tsx`
- `src/components/PlayerList.tsx`
- `src/components/MatchForm.tsx`
- `src/pages/PlayersPage.tsx`
- `src/pages/NewMatchPage.tsx`

**Success criteria:**
- A match can be entered end-to-end and persists in localStorage
- Validation blocks: same player on both teams, equal scores, empty fields
- Form resets cleanly after successful submission

### Phase 3: Dashboard & Leaderboard

**Deliverables:**
- `Leaderboard.tsx` — ranked table with win rate, streak badge, matches played
- `StatCard.tsx` — reusable metric tile (used for "Total Matches", "Most Active Player", "Top Win Rate")
- `RecentMatches.tsx` — list of last 5 matches with delete button
- `StreakBadge.tsx` — colored badge showing 🔥 +N or ❄️ -N
- Dashboard page assembling the above
- Empty state for zero players / zero matches

**Files:**
- `src/components/Leaderboard.tsx`
- `src/components/StatCard.tsx`
- `src/components/RecentMatches.tsx`
- `src/components/StreakBadge.tsx`
- `src/pages/DashboardPage.tsx`

**Success criteria:**
- Leaderboard correctly ranks by win rate with minimum match threshold
- Unranked players appear below a divider
- Empty state shown on first launch with "Add players to get started" CTA

### Phase 4: Charts & Head-to-Head

**Deliverables:**
- `WinRateChart.tsx` — AreaChart of cumulative win rate over time (Recharts)
- `ScoreDifferentialChart.tsx` — BarChart of avg score differential per player
- `HeadToHeadPanel.tsx` — dual player selector, W/L record, recent H2H matches
- `PlayerStatsPage.tsx` — per-player detailed view
- Stats page assembling all charts

**Files:**
- `src/components/charts/WinRateChart.tsx`
- `src/components/charts/ScoreDifferentialChart.tsx`
- `src/components/HeadToHeadPanel.tsx`
- `src/pages/StatsPage.tsx`

**Success criteria:**
- Charts render with correct data and are responsive
- Empty chart states handled gracefully (e.g., "No matches yet")
- H2H correctly filters to only matches where the two players were on opposing teams
- Chart tooltips show readable values

### Phase 5: Polish & Edge Cases

**Deliverables:**
- Export data button (JSON download) and import from JSON
- `localStorage` error handling (quota exceeded, unavailable)
- Mobile-responsive layout (tab bar at bottom on mobile)
- Delete match confirmation dialog
- Page transitions (subtle opacity fade via Framer Motion or CSS)
- `localStorage` unavailability warning banner (private browsing detection)
- App icon / browser tab title

**Files:**
- `src/lib/export.ts` (import function)
- `src/components/ExportImportPanel.tsx`
- `src/components/ErrorBanner.tsx`

**Success criteria:**
- Export produces valid JSON; import restores all data
- App shows a clear warning if localStorage is not available
- UI is usable on a 375px mobile viewport

---

## Alternative Approaches Considered

| Approach | Why Rejected |
|----------|-------------|
| SQLite via PGlite / OPFS | More complex setup; overkill for <1000 matches |
| Supabase backend | Requires a backend account; adds auth complexity; spec says "no backend needed" |
| Vue/Svelte instead of React | React has the richest shadcn/ui ecosystem |
| PocketBase (self-hosted backend) | Good for multi-device later, but adds DevOps; can migrate later |
| IndexedDB instead of localStorage | No meaningful benefit for this data volume; localStorage simpler |

**Future upgrade path:** The data model (array of `Match`, array of `Player`) maps directly to two database tables. When multi-device sync is needed, the same hook interface can be backed by a Supabase client with zero changes to UI components.

---

## System-Wide Impact

### Interaction Graph
All data flows through `useMatchStore` → `localStorage`. Stat derivations happen at render time via `lib/stats.ts` functions. No side effects or background processes.

### Error Propagation
- localStorage write failure → caught in `useLocalStorage` hook → toast notification shown
- localStorage unavailable (private mode) → app still renders but shows persistent warning banner
- Invalid match form data → blocked before storage write; never reaches the store

### State Lifecycle Risks
- Deleting a player does NOT delete their matches (orphan risk). Decision: retain orphaned match records; display deleted player name as "(deleted)".
- Importing JSON overwrites existing data — show a confirmation dialog first.

### API Surface Parity
`useMatchStore` exposes: `players`, `matches`, `addPlayer`, `addMatch`, `deleteMatch`, `deletePlayer`, `replaceAll` (for import). All UI components consume only this interface.

---

## Acceptance Criteria

### Functional Requirements

**Player Management**
- [ ] Add a player by name (trimmed, case-insensitive duplicate check)
- [ ] Delete a player (with confirmation; historical matches retained)
- [ ] Players list shows name, match count, and win rate

**Match Entry**
- [ ] Toggle between 1v1 and 2v2 mode
- [ ] Select players for Team A and Team B (dropdowns exclude already-selected players)
- [ ] Enter scores as non-negative integers
- [ ] Equal scores blocked by form validation with inline error
- [ ] Date field defaults to today; user can set a past date
- [ ] Form is disabled with explanatory message if < 2 players (1v1) or < 4 players (2v2)
- [ ] Successful submission resets the form and shows a success toast

**Dashboard**
- [ ] Leaderboard shows players ranked by win rate (min 3 matches to rank)
- [ ] Unranked players (< 3 matches) shown in separate section
- [ ] Each row shows: rank, name, wins, losses, win %, current streak
- [ ] Streak displayed as "+N 🔥" (win streak) or "-N ❄️" (loss streak)
- [ ] Top 3 stat cards: total matches, most active player, top win rate
- [ ] Recent matches list (last 5) with player names, scores, and date
- [ ] Empty state shown when no data exists

**Stats & Charts**
- [ ] Win rate area chart for any selected player (X: matches in order, Y: cumulative win rate)
- [ ] Score differential bar chart across all players
- [ ] Head-to-head panel: select 2 players → see W/L record and last 5 H2H matches
- [ ] Charts are responsive (fill their container width)

**Data Portability**
- [ ] "Export JSON" button downloads all data as `kicker-data-YYYY-MM-DD.json`
- [ ] "Import JSON" restores from a valid export file (with confirmation dialog)

### Non-Functional Requirements
- [ ] App loads in < 2s on a modern laptop
- [ ] All views usable on mobile (375px viewport)
- [ ] No visible layout shifts on initial data load
- [ ] Matches with deleted players display "(deleted)" for the player name gracefully

### Design Requirements
- [ ] Inter or Geist font
- [ ] Neutral zinc/slate color palette with a single accent (indigo)
- [ ] Win highlighted in green, loss in red, streak badges colored appropriately
- [ ] Consistent use of shadcn Card, Badge, Button, Table primitives
- [ ] No heavy shadows; minimal borders; generous whitespace

---

## Success Metrics

- All flows from the SpecFlow analysis work end-to-end without console errors
- Leaderboard correctly ranks a dataset of 5 players and 20 matches
- Charts render without distortion on both 1440px desktop and 375px mobile
- Export produces valid JSON; import round-trips the data losslessly
- First-run empty state is inviting and guides the user to add players

---

## Dependencies & Prerequisites

| Dependency | Version | Purpose |
|-----------|---------|---------|
| React | 18.x | UI framework |
| Vite | 5.x | Build tool |
| TypeScript | 5.x | Type safety |
| TailwindCSS | 3.x | Utility styling |
| shadcn/ui | latest | Component primitives |
| Recharts | 2.x | Data visualization |
| React Router | 6.x | Client-side routing |
| nanoid | 5.x | Unique ID generation |
| @fontsource/inter | latest | Typography |
| date-fns | 3.x | Date formatting utilities |

---

## Risk Analysis & Mitigation

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| localStorage cleared by user/browser | Medium | All data lost | JSON export button; warn on first launch |
| Data model needs breaking change | Low | Migration required | Export before any schema change; include version field in `AppData` |
| Single-device limitation conflicts with "colleagues" use case | High | Team adoption blocked | Document clearly; design for future Supabase migration |
| Chart performance with many matches | Low | Slow render | Recharts handles 500+ points fine; cap displayed history at 100 matches if needed |

---

## ERD

```mermaid
erDiagram
    PLAYER {
        string id PK
        string name
        string createdAt
    }

    MATCH {
        string id PK
        string date
        int scoreA
        int scoreB
    }

    MATCH_PLAYER_TEAM_A {
        string matchId FK
        string playerId FK
    }

    MATCH_PLAYER_TEAM_B {
        string matchId FK
        string playerId FK
    }

    PLAYER ||--o{ MATCH_PLAYER_TEAM_A : "plays on team A"
    PLAYER ||--o{ MATCH_PLAYER_TEAM_B : "plays on team B"
    MATCH ||--|{ MATCH_PLAYER_TEAM_A : "team A"
    MATCH ||--|{ MATCH_PLAYER_TEAM_B : "team B"
```

> Note: In implementation, `teamA` and `teamB` are string arrays on the `Match` object — no join tables needed in localStorage.

---

## File Structure

```
kicker/
  src/
    components/
      ui/                     # shadcn auto-generated
      charts/
        WinRateChart.tsx
        ScoreDifferentialChart.tsx
      Leaderboard.tsx
      StatCard.tsx
      RecentMatches.tsx
      StreakBadge.tsx
      MatchForm.tsx
      PlayerForm.tsx
      PlayerList.tsx
      HeadToHeadPanel.tsx
      ExportImportPanel.tsx
      ErrorBanner.tsx
    hooks/
      useLocalStorage.ts
      useMatchStore.ts
    lib/
      stats.ts
      export.ts
    pages/
      DashboardPage.tsx
      NewMatchPage.tsx
      StatsPage.tsx
      PlayersPage.tsx
    types.ts
    App.tsx
    main.tsx
  index.html
  vite.config.ts
  tailwind.config.ts
  tsconfig.json
  package.json
```

---

## Sources & References

### External References
- Vite docs: https://v6.vite.dev/guide
- shadcn/ui Vite install: https://ui.shadcn.com/docs/installation/vite
- Recharts API: https://recharts.github.io/api
- React Router v6: https://reactrouter.com/en/main
- TailwindCSS: https://tailwindcss.com/docs

### Design Inspiration
- Notion design system (neutral palette, clean typography, card-based layout)
- Apple Human Interface Guidelines (generous whitespace, clear hierarchy, single accent color)
