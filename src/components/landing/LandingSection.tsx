import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

type LandingSectionProps = {
  id?: string
  className?: string
  children: React.ReactNode
  muted?: boolean
}

export function LandingSection({ id, className, children, muted }: LandingSectionProps) {
  return (
    <section id={id} className={cn('relative py-20 md:py-28', muted && 'bg-muted/20', className)}>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="container mx-auto px-5 max-w-6xl"
      >
        {children}
      </motion.div>
    </section>
  )
}

export function SectionLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn('text-[11px] font-medium uppercase tracking-[0.14em] text-brand mb-3', className)}>
      {children}
    </p>
  )
}

export function SectionTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <h2
      className={cn(
        'text-2xl md:text-3xl lg:text-[2rem] font-semibold tracking-[-0.03em] leading-tight',
        className,
      )}
    >
      {children}
    </h2>
  )
}

export function SectionLead({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn('mt-4 text-[15px] md:text-base text-muted-foreground leading-relaxed max-w-xl', className)}>
      {children}
    </p>
  )
}

