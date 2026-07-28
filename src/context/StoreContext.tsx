import { createContext, useContext, type ReactNode } from 'react'
import { useMatchStore } from '@/hooks/useMatchStore'

type StoreContextType = ReturnType<typeof useMatchStore>

const StoreContext = createContext<StoreContextType | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const store = useMatchStore()
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}
