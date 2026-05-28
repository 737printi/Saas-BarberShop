import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery, useMutation } from '@tanstack/react-query'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Check, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  fetchAvailableSlots,
  createPublicAppointment,
  listPublicBarbersForService,
  listPublicServices,
} from '@/services/booking.service'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { maskPhone, isValidBrazilPhone } from '@/utils/phone'
import { formatCurrency } from '@/lib/utils'
import type { Barber, Service } from '@/types/database'
import { Logo } from '@/components/brand/Logo'
import { cn } from '@/lib/utils'

const STEPS = ['Serviço', 'Barbeiro', 'Data', 'Horário', 'Dados', 'Resumo']

const customerSchema = z.object({
  customerName: z.string().min(2, 'Nome obrigatório'),
  customerPhone: z.string().refine(isValidBrazilPhone, 'Telefone inválido'),
  customerEmail: z.union([z.string().email('E-mail inválido'), z.literal('')]).optional(),
})

type CustomerForm = z.infer<typeof customerSchema>

export function BookingWizard() {
  const navigate = useNavigate()
  const { slug } = useParams<{ slug: string }>()
  const [searchParams] = useSearchParams()
  const rescheduleCode = searchParams.get('code')

  const [step, setStep] = useState(0)
  const [serviceId, setServiceId] = useState<string | null>(null)
  const [barberId, setBarberId] = useState<string | null>(null)
  const [date, setDate] = useState<string | null>(null)
  const [time, setTime] = useState<string | null>(null)

  const form = useForm<CustomerForm>({
    resolver: zodResolver(customerSchema),
    defaultValues: { customerName: '', customerPhone: '', customerEmail: '' },
  })

  const { data: services } = useQuery({
    queryKey: ['booking-services', slug],
    enabled: !!slug,
    queryFn: async () => {
      const data = await listPublicServices(slug!)
      return data as Service[]
    },
  })

  const { data: barbers } = useQuery({
    queryKey: ['booking-barbers', slug, serviceId],
    enabled: !!slug && !!serviceId,
    queryFn: async () => {
      const data = await listPublicBarbersForService(slug!, serviceId!)
      return data as Barber[]
    },
  })

  const { data: slots, isLoading: loadingSlots } = useQuery({
    queryKey: ['slots', slug, barberId, serviceId, date],
    enabled: !!slug && !!barberId && !!serviceId && !!date,
    queryFn: () => fetchAvailableSlots(slug!, barberId!, serviceId!, date!),
  })

  const selectedService = services?.find((s) => s.id === serviceId)
  const selectedBarber = barbers?.find((b) => b.id === barberId)

  const bookingMutation = useMutation({
    mutationFn: () =>
      createPublicAppointment({
        slug: slug!,
        barberId: barberId!,
        serviceId: serviceId!,
        date: date!,
        startTime: time!,
        customerName: form.getValues('customerName'),
        customerPhone: form.getValues('customerPhone'),
        customerEmail: form.getValues('customerEmail') || undefined,
      }),
    onSuccess: (data) => {
      toast.success('Agendamento confirmado!')
      navigate(`/${slug}/agendamento/${data.code}`, {
        state: { phone: form.getValues('customerPhone'), fresh: true },
      })
    },
    onError: (e: Error) => toast.error(e.message || 'Erro ao agendar'),
  })

  const canNext = () => {
    if (step === 0) return !!serviceId
    if (step === 1) return !!barberId
    if (step === 2) return !!date
    if (step === 3) return !!time
    if (step === 4) return form.formState.isValid
    return true
  }

  const next = async () => {
    if (step === 4) {
      const valid = await form.trigger()
      if (!valid) return
    }
    if (step < 5) setStep(step + 1)
    else bookingMutation.mutate()
  }

  const dates = Array.from({ length: 14 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return format(d, 'yyyy-MM-dd')
  })

  return (
    <>
      <Helmet>
        <title>Agendar — BarberLink</title>
      </Helmet>
      <div className="container mx-auto max-w-xl px-5 py-12 md:py-16 app-canvas min-h-[80vh]">
        <div className="mb-10 space-y-3 animate-in">
          <Logo size="md" />
          <h1 className="text-2xl font-semibold tracking-[-0.03em] md:text-3xl pt-2">Agendar horário</h1>
          {rescheduleCode && (
            <p className="text-sm text-muted-foreground">Reagendando: {rescheduleCode}</p>
          )}
        </div>
        <div className="mb-10">
          <Progress value={((step + 1) / STEPS.length) * 100} />
          <div className="mt-5 flex justify-between gap-2">
            {STEPS.map((s, i) => (
              <span
                key={s}
                className={cn(
                  'text-[10px] sm:text-[11px] truncate transition-all duration-300 uppercase tracking-wide',
                  i === step && 'text-brand font-semibold',
                  i < step && 'text-foreground/60',
                  i > step && 'text-muted-foreground/60',
                )}
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            className="mt-8"
          >
            {step === 0 && (
              <div className="grid gap-3">
                {services?.map((s) => (
                  <Card
                    key={s.id}
                    className={cn(
                      'cursor-pointer border-0 transition-all duration-300 hover:shadow-elevated',
                      serviceId === s.id && 'ring-2 ring-brand/30 shadow-elevated glow-brand',
                    )}
                    onClick={() => setServiceId(s.id)}
                  >
                    <CardContent className="flex items-center justify-between p-4">
                      <div>
                        <p className="font-medium">{s.name}</p>
                        <p className="text-sm text-muted-foreground">{s.duration_minutes} min</p>
                      </div>
                      <p className="font-semibold">{formatCurrency(Number(s.price))}</p>
                      {serviceId === s.id && <Check className="h-5 w-5 text-primary" />}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {step === 1 && (
              <div className="grid gap-3 sm:grid-cols-2">
                {barbers?.map((b) => (
                  <Card
                    key={b.id}
                    className={cn(
                      'cursor-pointer border-0 transition-all duration-300 hover:shadow-elevated',
                      barberId === b.id && 'ring-2 ring-brand/30 shadow-elevated',
                    )}
                    onClick={() => setBarberId(b.id)}
                  >
                    <CardContent className="flex items-center gap-3 p-4">
                      <Avatar>
                        <AvatarImage src={b.photo_url ?? undefined} />
                        <AvatarFallback>{b.name.slice(0, 2)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{b.name}</p>
                        <p className="text-xs text-muted-foreground">{b.specialty}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {step === 2 && (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {dates.map((d) => {
                  const dayLabel = format(new Date(d + 'T12:00:00'), 'EEE dd/MM', { locale: ptBR })
                  return (
                    <Button
                      key={d}
                      variant={date === d ? 'default' : 'outline'}
                      className="h-auto flex-col py-3"
                      onClick={() => setDate(d)}
                    >
                      {dayLabel}
                    </Button>
                  )
                })}
              </div>
            )}

            {step === 3 && (
              <div>
                {loadingSlots ? (
                  <div className="grid grid-cols-3 gap-2">
                    {Array.from({ length: 9 }).map((_, i) => (
                      <Skeleton key={i} className="h-10" />
                    ))}
                  </div>
                ) : slots?.length ? (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {slots.map((slot) => (
                      <Button
                        key={slot}
                        variant={time === slot ? 'default' : 'outline'}
                        onClick={() => setTime(slot)}
                      >
                        {slot}
                      </Button>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">Nenhum horário disponível nesta data.</p>
                )}
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Nome *</Label>
                  <Input id="name" {...form.register('customerName')} className="mt-1" />
                  {form.formState.errors.customerName && (
                    <p className="text-sm text-destructive mt-1">{form.formState.errors.customerName.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="phone">Telefone *</Label>
                  <Input
                    id="phone"
                    value={form.watch('customerPhone')}
                    onChange={(e) => form.setValue('customerPhone', maskPhone(e.target.value), { shouldValidate: true })}
                    className="mt-1"
                  />
                  {form.formState.errors.customerPhone && (
                    <p className="text-sm text-destructive mt-1">{form.formState.errors.customerPhone.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="email">E-mail (opcional)</Label>
                  <Input id="email" type="email" {...form.register('customerEmail')} className="mt-1" />
                </div>
              </div>
            )}

            {step === 5 && selectedService && selectedBarber && (
              <Card className="p-6">
                <h3 className="font-semibold mb-4">Resumo do agendamento</h3>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between"><dt className="text-muted-foreground">Serviço</dt><dd>{selectedService.name}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">Barbeiro</dt><dd>{selectedBarber.name}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">Data</dt><dd>{date && format(new Date(date + 'T12:00:00'), 'dd/MM/yyyy')}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">Horário</dt><dd>{time}</dd></div>
                  <div className="flex justify-between border-t pt-2 font-semibold"><dt>Total</dt><dd>{formatCurrency(Number(selectedService.price))}</dd></div>
                </dl>
              </Card>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 flex justify-between">
          <Button variant="outline" disabled={step === 0} onClick={() => setStep(step - 1)}>
            <ChevronLeft className="h-4 w-4 mr-1" /> Voltar
          </Button>
          <Button onClick={next} disabled={!canNext() || bookingMutation.isPending}>
            {bookingMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : step === 5 ? 'Confirmar' : 'Continuar'}
            {step < 5 && !bookingMutation.isPending && <ChevronRight className="h-4 w-4 ml-1" />}
          </Button>
        </div>
      </div>
    </>
  )
}
