import { useRef } from 'react'
import { useStore } from '@/context/StoreContext'
import { exportData, importData } from '@/lib/export'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { useToast } from '@/hooks/use-toast'
import { Download, Upload } from 'lucide-react'
import type { AppData } from '@/types'
import { useState } from 'react'

export function ExportImportPanel() {
  const { players, matches, replaceAll } = useStore()
  const { toast } = useToast()
  const fileRef = useRef<HTMLInputElement>(null)
  const [pendingData, setPendingData] = useState<AppData | null>(null)

  function handleExport() {
    exportData({ version: 1, players, matches })
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const data = await importData(file)
      setPendingData(data)
    } catch (err) {
      toast({ title: 'Import failed', description: (err as Error).message, variant: 'destructive' })
    }
    e.target.value = ''
  }

  function confirmImport() {
    if (!pendingData) return
    replaceAll(pendingData)
    setPendingData(null)
    toast({ title: 'Data imported successfully!' })
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" size="sm" onClick={handleExport} className="gap-1.5">
        <Download className="h-4 w-4" /> Export JSON
      </Button>

      <AlertDialog open={!!pendingData} onOpenChange={open => !open && setPendingData(null)}>
        <AlertDialogTrigger asChild>
          <Button variant="outline" size="sm" className="gap-1.5" onClick={() => fileRef.current?.click()}>
            <Upload className="h-4 w-4" /> Import JSON
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Overwrite all data?</AlertDialogTitle>
            <AlertDialogDescription>
              Importing will replace all current players and matches with the data from the file. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmImport}>Import</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleFileChange} />
    </div>
  )
}
