import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { XCircle, Calendar } from 'lucide-react'
import { toast } from 'sonner'
import { useMutation, useQuery } from '@tanstack/react-query'
import { cancelAppointment, getAppointmentPublic } from '@/services/booking.service'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { maskPhone, isValidBrazilPhone } from '@/utils/phone'
import { statusLabels, statusBadgeVariant } from '@/utils/appointment-status'
import { formatDate, formatTime } from '@/lib/utils'
import type { AppointmentStatus } from '@/types/database'

export function AppointmentManage() {
  const { slug, code } = useParams<{ slug: string; code: string }>()
  const location = useLocation()
  const initialPhone = (location.state as { phone?: string })?.phone ?? ''
  const [phone, setPhone] = useState(initialPhone)
  const [verified, setVerified] = useState(!!initialPhone)

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['appointment-public', slug, code, phone],
    enabled: verified && !!slug && !!code && isValidBrazilPhone(phone),
    queryFn: () => getAppointmentPublic(slug!, code!, phone),
  })

  const cancelMutation = useMutation({
    mutationFn: () => cancelAppointment(slug!, code!, phone),
    onSuccess: () => {
      toast.success('Agendamento cancelado')
      refetch()
    },
    onError: () => toast.error('Não foi possível cancelar'),
  })

  const appointment = data as {
    code: string
    status: AppointmentStatus
    appointment_date: string
    start_time: string
    customer_name: string
    barber_name: string
    service_name: string
    barbershop_name: string
    address?: string
  } | null

  if (!verified) {
    return (
      <div className="container mx-auto max-w-md px-4 py-16">
        <Card>
          <CardHeader>
            <CardTitle>Consultar agendamento</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">Código: <span className="font-mono font-medium">{code}</span></p>
            <div>
              <Label>Telefone usado no agendamento</Label>
              <Input
                value={phone}
                onChange={(e) => setPhone(maskPhone(e.target.value))}
                className="mt-1"
              />
            </div>
            <Button
              className="w-full"
              disabled={!isValidBrazilPhone(phone)}
              onClick={() => setVerified(true)}
            >
              Verificar
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-md px-4 py-16 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (!appointment) {
    return (
      <div className="container mx-auto max-w-md px-4 py-16 text-center">
        <p className="text-muted-foreground">Agendamento não encontrado.</p>
        <Button asChild className="mt-4"><Link to={`/${slug}/agendar`}>Novo agendamento</Link></Button>
      </div>
    )
  }

  return (
    <>
      <Helmet>
        <title>Agendamento {appointment.code}</title>
      </Helmet>
      <div className="container mx-auto max-w-lg px-4 py-12">
        <Card>
          <CardHeader className="text-center">
            <p className="text-sm text-muted-foreground">Código do agendamento</p>
            <CardTitle className="font-mono text-2xl">{appointment.code}</CardTitle>
            <Badge variant={statusBadgeVariant[appointment.status]} className="mx-auto mt-2">
              {statusLabels[appointment.status]}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Data</dt><dd>{formatDate(appointment.appointment_date)} às {formatTime(appointment.start_time)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Barbeiro</dt><dd>{appointment.barber_name}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Serviço</dt><dd>{appointment.service_name}</dd></div>
            </dl>
            <div className="flex flex-col gap-2 pt-4">
              {appointment.status !== 'cancelled' && appointment.status !== 'completed' && (
                <>
                  <Button variant="outline" asChild className="gap-2">
                    <Link to={`/${slug}/agendar?code=${code}`}>
                      <Calendar className="h-4 w-4" /> Reagendar
                    </Link>
                  </Button>
                  <Button
                    variant="destructive"
                    className="gap-2"
                    onClick={() => cancelMutation.mutate()}
                    disabled={cancelMutation.isPending}
                  >
                    <XCircle className="h-4 w-4" /> Cancelar agendamento
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
