import type { AppData } from '../types'
import { format } from 'date-fns'

export function exportData(data: AppData): void {
  const filename = `kicker-data-${format(new Date(), 'yyyy-MM-dd')}.json`
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function importData(file: File): Promise<AppData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = e => {
      try {
        const parsed = JSON.parse(e.target?.result as string) as AppData
        if (!Array.isArray(parsed.players) || !Array.isArray(parsed.matches)) {
          reject(new Error('Invalid file: missing players or matches arrays'))
          return
        }
        resolve(parsed)
      } catch {
        reject(new Error('Invalid JSON file'))
      }
    }
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsText(file)
  })
}

export function isLocalStorageAvailable(): boolean {
  try {
    const key = '__kicker_ls_test__'
    localStorage.setItem(key, '1')
    localStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}
