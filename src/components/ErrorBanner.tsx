import { isLocalStorageAvailable } from '@/lib/export'

export function ErrorBanner() {
  if (isLocalStorageAvailable()) return null
  return (
    <div className="bg-amber-50 border border-amber-200 text-amber-800 text-sm px-4 py-2.5 text-center">
      localStorage is unavailable (private browsing?). Data will not persist after you close this tab.
    </div>
  )
}
