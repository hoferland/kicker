import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { StoreProvider, useStore } from '@/context/StoreContext'
import { Toaster } from '@/components/Toaster'
import { ErrorBanner } from '@/components/ErrorBanner'
import { ExportImportPanel } from '@/components/ExportImportPanel'
import { DashboardPage } from '@/pages/DashboardPage'
import { NewMatchPage } from '@/pages/NewMatchPage'
import { StatsPage } from '@/pages/StatsPage'
import { PlayersPage } from '@/pages/PlayersPage'
import { LayoutDashboard, PlusCircle, BarChart2, Users } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/new-match', icon: PlusCircle, label: 'New Match' },
  { to: '/stats', icon: BarChart2, label: 'Stats' },
  { to: '/players', icon: Users, label: 'Players' },
]

function Layout({ children }: { children: React.ReactNode }) {
  const { loading } = useStore()
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground text-sm">
        Loading…
      </div>
    )
  }
  return (
    <div className="min-h-screen flex flex-col">
      <ErrorBanner />

      {/* Desktop top nav */}
      <header className="hidden sm:flex items-center justify-between border-b px-6 py-3 bg-white/80 backdrop-blur sticky top-0 z-10">
        <div className="flex items-center gap-1">
          <span className="text-lg mr-4">⚽</span>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-zinc-900 text-white'
                    : 'text-muted-foreground hover:text-foreground hover:bg-zinc-100'
                )
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </div>
        <ExportImportPanel />
      </header>

      {/* Main content */}
      <main className="flex-1 px-4 sm:px-6 py-6 max-w-4xl mx-auto w-full pb-24 sm:pb-6">
        {children}
      </main>

      {/* Mobile bottom nav */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 border-t bg-white flex z-10">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              cn(
                'flex-1 flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition-colors',
                isActive ? 'text-zinc-900' : 'text-muted-foreground'
              )
            }
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/new-match" element={<NewMatchPage />} />
            <Route path="/stats" element={<StatsPage />} />
            <Route path="/players" element={<PlayersPage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
      <Toaster />
    </StoreProvider>
  )
}
