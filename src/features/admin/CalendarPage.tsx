import { useCallback, useMemo, useState } from 'react'
import { Calendar, dateFnsLocalizer, type View } from 'react-big-calendar'
import { format, parse, startOfWeek, getDay } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useQuery } from '@tanstack/react-query'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import { supabase } from '@/lib/supabase/client'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@/components/brand/PageHeader'
import { useAuth } from '@/hooks/useAuth'
import { useBarberScope } from '@/hooks/useBarberScope'
import { statusLabels } from '@/utils/appointment-status'
import { parseAppointmentDateTime } from '@/utils/appointment-datetime'
import type { Appointment, AppointmentStatus } from '@/types/database'

const locales = { 'pt-BR': ptBR }
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales })

const statusEventColors: Record<AppointmentStatus, string> = {
  pending: 'oklch(0.72 0.14 165)',
  confirmed: 'oklch(0.52 0.22 264)',
  completed: 'oklch(0.45 0.02 265)',
  cancelled: 'oklch(0.55 0.01 250)',
  no_show: 'oklch(0.55 0.2 25)',
}

interface CalEvent {
  id: string
  title: string
  start: Date
  end: Date
  status: AppointmentStatus
}

export function CalendarPage() {
  const { isAdmin } = useAuth()
  const { barberId } = useBarberScope()
  const [view, setView] = useState<View>('week')
  const [date, setDate] = useState(new Date())

  const { data: appointments, isLoading } = useQuery({
    queryKey: ['calendar-appointments', barberId, isAdmin],
    queryFn: async () => {
      let q = supabase
        .from('appointments')
        .select('*, customers(name), barbers(name), services(name)')
        .order('appointment_date')
        .order('start_time')

      if (!isAdmin && barberId) {
        q = q.eq('barber_id', barberId)
      }

      const { data, error } = await q
      if (error) throw error
      return data
    },
  })

  const events: CalEvent[] = useMemo(() => {
    if (!appointments?.length) return []

    return appointments
      .map((a) => {
        const apt = a as Appointment & { customers: { name: string }; services: { name: string } }
        try {
          const start = parseAppointmentDateTime(apt.appointment_date, apt.start_time)
          const end = parseAppointmentDateTime(apt.appointment_date, apt.end_time)
          if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null
          return {
            id: apt.id,
            title: `${apt.customers?.name ?? 'Cliente'} — ${apt.services?.name ?? 'Serviço'}`,
            start,
            end,
            status: apt.status,
          }
        } catch {
          return null
        }
      })
      .filter(Boolean) as CalEvent[]
  }, [appointments])

  const eventStyleGetter = useCallback((event: CalEvent) => {
    const bg = statusEventColors[event.status] ?? '#171717'
    return {
      style: {
        backgroundColor: bg,
        borderColor: bg,
        color: '#fff',
        borderRadius: '6px',
        border: 'none',
        fontSize: '12px',
        opacity: event.status === 'cancelled' ? 0.5 : 1,
      },
    }
  }, [])

  return (
    <div className="space-y-6">
      <PageHeader
        title={isAdmin ? 'Agenda geral' : 'Minha agenda'}
        description={`${appointments?.length ?? 0} agendamento(s) registrados`}
      >
        <div className="flex flex-wrap gap-2 justify-end">
          {(Object.keys(statusLabels) as AppointmentStatus[]).map((s) => (
            <Badge key={s} variant="outline" className="gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: statusEventColors[s] }} />
              {statusLabels[s]}
            </Badge>
          ))}
        </div>
      </PageHeader>

      <div className="space-y-5">
        <Tabs value={view} onValueChange={(v) => setView(v as View)}>
          <TabsList>
            <TabsTrigger value="day">Dia</TabsTrigger>
            <TabsTrigger value="week">Semana</TabsTrigger>
            <TabsTrigger value="month">Mês</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="h-[min(600px,70vh)]">
          {isLoading ? (
            <Skeleton className="h-full w-full" />
          ) : events.length === 0 ? (
            <div className="flex h-full items-center justify-center text-muted-foreground text-sm">
              Nenhum agendamento cadastrado ainda.
            </div>
          ) : (
            <Calendar
              localizer={localizer}
              events={events}
              view={view}
              onView={setView}
              date={date}
              onNavigate={setDate}
              culture="pt-BR"
              eventPropGetter={eventStyleGetter as never}
              messages={{
                today: 'Hoje',
                previous: 'Anterior',
                next: 'Próximo',
                month: 'Mês',
                week: 'Semana',
                day: 'Dia',
                noEventsInRange: 'Sem agendamentos neste período',
              }}
            />
          )}
        </div>
      </div>
    </div>
  )
}
