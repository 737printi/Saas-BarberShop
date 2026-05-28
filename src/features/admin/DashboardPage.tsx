import { useQuery } from '@tanstack/react-query'
import { Calendar, Clock, TrendingUp, DollarSign, Users, XCircle } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { supabase } from '@/lib/supabase/client'
import { PageHeader } from '@/components/brand/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/hooks/useAuth'
import { useBarberScope } from '@/hooks/useBarberScope'
import { formatCurrency } from '@/lib/utils'
import type { Appointment } from '@/types/database'

function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_dashboard_stats')
      if (error) throw error
      return data as {
        today_count: number
        today_revenue: number
        cancellation_rate: number
        top_barber: string
        recurring_customers: number
      }
    },
  })

  const { data: chartData } = useQuery({
    queryKey: ['dashboard-chart'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_appointments_chart', { p_days: 7 })
      if (error) throw error
      return (data ?? []) as { date: string; count: number; revenue: number }[]
    },
  })

  const { data: todayAppointments } = useQuery({
    queryKey: ['today-appointments'],
    queryFn: async () => {
      const today = new Date().toISOString().slice(0, 10)
      const { data, error } = await supabase
        .from('appointments')
        .select('*, customers(name), barbers(name), services(name)')
        .eq('appointment_date', today)
        .not('status', 'eq', 'cancelled')
        .order('start_time')
        .limit(10)
      if (error) throw error
      return data
    },
  })

  if (isLoading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  const cards = [
    { title: 'Agendamentos hoje', value: stats?.today_count ?? 0, icon: Calendar },
    { title: 'Faturamento hoje', value: formatCurrency(Number(stats?.today_revenue ?? 0)), icon: DollarSign },
    { title: 'Clientes recorrentes', value: stats?.recurring_customers ?? 0, icon: Users },
    { title: 'Taxa cancelamento', value: `${stats?.cancellation_rate ?? 0}%`, icon: XCircle },
  ]

  return (
    <div className="space-y-8">
      <PageHeader title="Dashboard" description="Visão geral da operação da barbearia" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <StatCard key={c.title} title={c.title} value={c.value} icon={c.icon} />
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
            Agendamentos — últimos 7 dias
          </CardTitle>
        </CardHeader>
        <CardContent className="h-64 min-h-[200px]">
          <ResponsiveContainer width="100%" height="100%" minHeight={200}>
            <BarChart data={chartData ?? []}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border/60" vertical={false} />
              <XAxis dataKey="date" tickFormatter={(v) => String(v).slice(5)} fontSize={11} tickLine={false} axisLine={false} />
              <YAxis fontSize={11} allowDecimals={false} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  borderRadius: '0.625rem',
                  border: '1px solid var(--border)',
                  background: 'var(--card)',
                }}
              />
              <Bar dataKey="count" fill="var(--brand)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Agendamentos de hoje</CardTitle>
        </CardHeader>
        <CardContent>
          {todayAppointments?.length ? (
            <ul className="divide-y divide-border/60">
              {todayAppointments.map((a) => {
                const apt = a as Appointment & {
                  customers: { name: string }
                  barbers: { name: string }
                  services: { name: string }
                }
                return (
                  <li key={apt.id} className="flex justify-between gap-4 py-3 text-sm first:pt-0 last:pb-0">
                    <span>
                      <span className="font-medium">{apt.customers?.name}</span>
                      <span className="text-muted-foreground"> — {apt.services?.name}</span>
                      <span className="text-muted-foreground text-xs ml-1">({apt.barbers?.name})</span>
                    </span>
                    <span className="tabular-nums text-muted-foreground shrink-0">{apt.start_time?.slice(0, 5)}</span>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground py-4">Nenhum agendamento para hoje.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function BarberDashboard() {
  const { barberId } = useBarberScope()

  const { data: stats, isLoading } = useQuery({
    queryKey: ['barber-dashboard-stats'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_barber_dashboard_stats')
      if (error) throw error
      return data as { today_count: number; week_count: number; pending_count: number }
    },
  })

  const { data: chartData } = useQuery({
    queryKey: ['barber-dashboard-chart'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_barber_appointments_chart', { p_days: 7 })
      if (error) throw error
      return (data ?? []) as { date: string; count: number }[]
    },
  })

  const { data: todayAppointments } = useQuery({
    queryKey: ['barber-today-appointments', barberId],
    enabled: !!barberId,
    queryFn: async () => {
      const today = new Date().toISOString().slice(0, 10)
      const { data, error } = await supabase
        .from('appointments')
        .select('*, customers(name), services(name)')
        .eq('appointment_date', today)
        .not('status', 'eq', 'cancelled')
        .order('start_time')
      if (error) throw error
      return data
    },
  })

  if (isLoading) {
    return <Skeleton className="h-64 w-full rounded-xl" />
  }

  const cards = [
    { title: 'Hoje', value: stats?.today_count ?? 0, icon: Calendar },
    { title: 'Esta semana', value: stats?.week_count ?? 0, icon: TrendingUp },
    { title: 'Pendentes', value: stats?.pending_count ?? 0, icon: Clock },
  ]

  return (
    <div className="space-y-8">
      <PageHeader title="Meu painel" description="Somente os seus agendamentos e métricas" />

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <StatCard key={c.title} title={c.title} value={c.value} icon={c.icon} />
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Seus agendamentos — 7 dias</CardTitle>
        </CardHeader>
        <CardContent className="h-56 min-h-[180px]">
          <ResponsiveContainer width="100%" height="100%" minHeight={180}>
            <BarChart data={chartData ?? []}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border/60" vertical={false} />
              <XAxis dataKey="date" tickFormatter={(v) => String(v).slice(5)} fontSize={11} tickLine={false} axisLine={false} />
              <YAxis fontSize={11} allowDecimals={false} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  borderRadius: '0.625rem',
                  border: '1px solid var(--border)',
                  background: 'var(--card)',
                }}
              />
              <Bar dataKey="count" fill="var(--brand)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Agenda de hoje</CardTitle>
        </CardHeader>
        <CardContent>
          {todayAppointments?.length ? (
            <ul className="divide-y divide-border/60">
              {todayAppointments.map((a) => {
                const apt = a as Appointment & { customers: { name: string }; services: { name: string } }
                return (
                  <li key={apt.id} className="flex justify-between gap-4 py-3 text-sm">
                    <span className="font-medium">
                      {apt.customers?.name}
                      <span className="text-muted-foreground font-normal"> — {apt.services?.name}</span>
                    </span>
                    <span className="tabular-nums text-muted-foreground">{apt.start_time?.slice(0, 5)}</span>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground py-4">Nenhum agendamento para hoje.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export function DashboardPage() {
  const { isAdmin } = useAuth()
  return isAdmin ? <AdminDashboard /> : <BarberDashboard />
}
