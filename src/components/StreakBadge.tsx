import { cn } from '@/lib/utils'

interface StreakBadgeProps {
  streak: number
  className?: string
}

export function StreakBadge({ streak, className }: StreakBadgeProps) {
  if (streak === 0) return <span className={cn('text-xs text-muted-foreground', className)}>—</span>

  const isWin = streak > 0
  const abs = Math.abs(streak)

  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold',
        isWin ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800',
        className
      )}
    >
      {isWin ? '🔥' : '❄️'} {isWin ? '+' : '-'}{abs}
    </span>
  )
}
