import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

type StatCardProps = {
  title: string
  value: string | number
  icon: LucideIcon
  className?: string
  trend?: string
}

export function StatCard({ title, value, icon: Icon, className, trend }: StatCardProps) {
  return (
    <div
      className={cn(
        'group relative rounded-2xl bg-card p-6 shadow-soft transition-all duration-300 hover:shadow-elevated',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-3 min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">{title}</p>
          <p className="text-3xl font-semibold tracking-[-0.03em] tabular-nums">{value}</p>
          {trend && <p className="text-xs text-mint font-medium">{trend}</p>}
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-muted text-brand transition-transform duration-300 group-hover:scale-105">
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </div>
      </div>
    </div>
  )
}
