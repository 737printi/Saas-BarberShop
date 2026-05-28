import { Copy, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useSettings } from '@/hooks/useSettings'

export function BookingLinkCard({ compact = false }: { compact?: boolean }) {
  const { data: settings } = useSettings()
  const baseUrl = import.meta.env.VITE_APP_URL || (typeof window !== 'undefined' ? window.location.origin : '')
  const bookingUrl = `${baseUrl}/${settings?.slug ?? 'barbearia-premium'}/agendar`

  const copy = () => {
    navigator.clipboard.writeText(bookingUrl)
    toast.success('Link copiado')
  }

  if (compact) {
    return (
      <div className="rounded-xl bg-brand-muted/60 p-3.5 space-y-3">
        <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-brand">Agendamento</p>
        <p className="font-mono text-[11px] text-foreground/80 truncate leading-none">{bookingUrl}</p>
        <div className="flex gap-2">
          <Button size="sm" variant="default" className="h-8 flex-1 text-xs" onClick={copy}>
            <Copy className="h-3 w-3 mr-1" />
            Copiar
          </Button>
          <Button size="sm" variant="outline" className="h-8 px-3" asChild>
            <a href={bookingUrl} target="_blank" rel="noreferrer" aria-label="Abrir">
              <ExternalLink className="h-3 w-3" />
            </a>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl p-6 md:p-7 shadow-elevated',
        'bg-gradient-to-br from-foreground via-foreground to-[oklch(0.2_0.04_264)] text-background',
      )}
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-brand/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-mint/10 rounded-full blur-3xl translate-y-1/3 pointer-events-none" />
      <div className="relative flex flex-col sm:flex-row sm:items-end gap-6 justify-between">
        <div className="space-y-2 min-w-0 flex-1">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-background/50">Link público</p>
          <p className="text-lg font-semibold tracking-tight font-brand">Compartilhe com clientes</p>
          <p className="font-mono text-sm text-background/70 truncate max-w-md">{bookingUrl}</p>
        </div>
        <div className="flex gap-2 shrink-0">
          <Button
            variant="secondary"
            className="bg-background text-foreground hover:bg-background/90 border-0 rounded-full"
            onClick={copy}
          >
            <Copy className="h-4 w-4 mr-1.5" />
            Copiar link
          </Button>
          <Button
            variant="outline"
            className="rounded-full border-background/20 bg-transparent text-background hover:bg-background/10"
            asChild
          >
            <a href={bookingUrl} target="_blank" rel="noreferrer">
              <ExternalLink className="h-4 w-4 mr-1.5" />
              Abrir
            </a>
          </Button>
        </div>
      </div>
    </div>
  )
}
