import { cn } from '@/lib/utils'

type PageHeaderProps = {
  title: string
  description?: string
  children?: React.ReactNode
  className?: string
}

export function PageHeader({ title, description, children, className }: PageHeaderProps) {
  return (
    <div className={cn('flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-[-0.03em] md:text-[1.75rem]">{title}</h1>
        {description && (
          <p className="text-[15px] text-muted-foreground max-w-lg leading-relaxed">{description}</p>
        )}
      </div>
      {children && <div className="flex shrink-0 flex-wrap items-center gap-2">{children}</div>}
    </div>
  )
}
