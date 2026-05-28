import { cn } from '@/lib/utils'

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-xl bg-muted/80 animate-pulse', className)}
      style={{ animationDuration: '1.8s' }}
      {...props}
    />
  )
}

export { Skeleton }
