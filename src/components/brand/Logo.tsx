import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

type LogoProps = {
  className?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  to?: string
  inverted?: boolean
}

const sizeClasses = {
  sm: 'text-[15px]',
  md: 'text-lg',
  lg: 'text-xl',
  xl: 'text-2xl md:text-3xl',
}

/** Logotipo tipográfico — apenas BarberLink */
export function Logo({ className, size = 'md', to, inverted }: LogoProps) {
  const wordmark = (
    <span
      className={cn(
        'font-brand font-semibold tracking-[-0.04em] select-none',
        sizeClasses[size],
        inverted ? 'text-background' : 'text-foreground',
        className,
      )}
    >
      BarberLink
    </span>
  )

  if (to) {
    return (
      <Link to={to} className="inline-block transition-opacity duration-200 hover:opacity-75">
        {wordmark}
      </Link>
    )
  }

  return wordmark
}
