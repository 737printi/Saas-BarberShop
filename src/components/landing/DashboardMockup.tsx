import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

/** Mockups neutros (SaaS) — sem dados de barbearia específica */
export function DashboardMockup({ className }: { className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
      className={cn('relative mx-auto w-full max-w-[560px]', className)}
    >
      <div className="absolute -inset-6 rounded-[2.5rem] bg-brand/15 blur-3xl opacity-70 pointer-events-none" />
      <div className="relative rounded-3xl bg-card shadow-elevated overflow-hidden border border-border/35">
        <div className="flex items-center gap-2 px-5 py-4 bg-muted/25 border-b border-border/35">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-foreground/12" />
            <span className="h-2.5 w-2.5 rounded-full bg-foreground/12" />
            <span className="h-2.5 w-2.5 rounded-full bg-foreground/12" />
          </div>
          <div className="flex-1 mx-4 h-7 rounded-xl bg-muted/70 max-w-[240px]" />
          <div className="h-7 w-20 rounded-full bg-brand/20" />
        </div>
        <div className="flex min-h-[320px]">
          <aside className="hidden sm:block w-[160px] border-r border-border/35 p-4 space-y-2 bg-sidebar/50">
            <div className="h-3 w-24 rounded bg-foreground/80 mb-5" />
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className={cn(
                  'h-8 rounded-xl',
                  i === 1 ? 'bg-brand-muted ring-1 ring-brand/20' : 'bg-muted/45',
                )}
              />
            ))}
            <div className="mt-6 rounded-2xl bg-muted/30 p-3 space-y-2">
              <div className="h-2 w-14 rounded bg-muted-foreground/20" />
              <div className="h-8 rounded-xl bg-brand/25" />
            </div>
          </aside>
          <div className="flex-1 p-5 space-y-5">
            <div className="grid grid-cols-2 gap-3">
              {[
                { w: '78%', accent: true },
                { w: '56%' },
                { w: '48%' },
                { w: '62%', mint: true },
              ].map((stat, i) => (
                <div key={i} className="rounded-2xl bg-muted/35 p-4 space-y-2">
                  <div className="h-2 w-16 rounded bg-muted-foreground/20" />
                  <div
                    className={cn(
                      'h-6 rounded-xl',
                      stat.accent && 'bg-brand/80 w-[78%]',
                      stat.mint && 'bg-mint/60 w-[48%]',
                    )}
                    style={!stat.accent && !stat.mint ? { width: stat.w } : undefined}
                  />
                </div>
              ))}
            </div>
            <div className="rounded-2xl bg-muted/25 p-4 h-36 relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,oklch(0.52_0.22_264/0.15),transparent_55%)] pointer-events-none" />
              <div className="relative flex items-end gap-1.5 h-20 mt-6">
                {[35, 62, 44, 78, 50, 90, 66].map((h, i) => (
                  <div key={i} className="flex-1 rounded-t-xl bg-brand/65" style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="rounded-2xl bg-muted/25 p-4 space-y-2">
                  <div className="h-2 w-20 rounded bg-muted-foreground/20" />
                  <div className="h-3 w-12 rounded bg-foreground/15" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export function CalendarMockup({ className }: { className?: string }) {
  return (
    <div className={cn('rounded-3xl bg-card shadow-soft overflow-hidden', className)}>
      <div className="flex items-center justify-between gap-3 p-4 border-b border-border/35">
        <div className="h-3 w-28 rounded bg-foreground/15" />
        <div className="flex gap-2">
          {['Dia', 'Semana', 'Mês'].map((t, i) => (
            <span
              key={t}
              className={cn(
                'text-[10px] px-3 py-1.5 rounded-full',
                i === 1 ? 'bg-brand text-brand-foreground' : 'bg-muted/45 text-muted-foreground',
              )}
            >
              {t}
            </span>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-7 gap-px bg-border/25 p-3">
        {Array.from({ length: 28 }).map((_, i) => (
          <div
            key={i}
            className={cn(
              'aspect-square rounded-2xl bg-muted/20',
              [6, 13, 19].includes(i) && 'bg-brand/20 ring-1 ring-brand/25',
            )}
          />
        ))}
      </div>
    </div>
  )
}

export function BookingFlowMockup({ className }: { className?: string }) {
  return (
    <div className={cn('rounded-3xl bg-card shadow-soft overflow-hidden', className)}>
      <div className="p-4 border-b border-border/35 flex items-center justify-between gap-3">
        <div className="space-y-2">
          <div className="h-2.5 w-24 rounded bg-foreground/15" />
          <div className="h-2 w-32 rounded bg-muted-foreground/15" />
        </div>
        <div className="h-9 w-24 rounded-full bg-brand/20" />
      </div>
      <div className="p-4 space-y-3">
        {['Serviço', 'Equipe', 'Agenda', 'Confirmação'].map((label, i) => (
          <div key={label} className="flex items-center gap-3">
            <span
              className={cn(
                'h-7 w-7 rounded-2xl flex items-center justify-center text-[10px] font-semibold',
                i <= 1 ? 'bg-brand-muted text-brand' : 'bg-muted/35 text-muted-foreground',
              )}
            >
              {i + 1}
            </span>
            <div className="flex-1 rounded-2xl bg-muted/20 px-4 py-3 flex items-center justify-between">
              <span className={cn('text-sm', i <= 1 ? 'text-foreground' : 'text-muted-foreground')}>
                {label}
              </span>
              <span className="h-2 w-12 rounded bg-foreground/10" />
            </div>
          </div>
        ))}
        <div className="pt-2">
          <div className="h-11 rounded-full bg-brand shadow-soft" />
        </div>
      </div>
    </div>
  )
}

export function TableMockup({ className }: { className?: string }) {
  return (
    <div className={cn('rounded-3xl bg-card shadow-soft overflow-hidden', className)}>
      <div className="p-4 border-b border-border/35 flex items-center justify-between gap-3">
        <div className="h-3 w-32 rounded bg-foreground/15" />
        <div className="h-9 w-28 rounded-full bg-brand/20" />
      </div>
      <div className="p-3 space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className={cn(
              'flex items-center justify-between gap-3 rounded-2xl px-4 py-3',
              i === 0 ? 'bg-brand-muted/60' : 'bg-muted/20',
            )}
          >
            <div className="space-y-2 flex-1">
              <div className="h-2.5 w-40 rounded bg-foreground/15" />
              <div className="h-2 w-24 rounded bg-muted-foreground/20" />
            </div>
            <div className="h-2.5 w-16 rounded bg-foreground/10" />
          </div>
        ))}
      </div>
    </div>
  )
}

