import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase/client'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { statusLabels, statusBadgeVariant } from '@/utils/appointment-status'
import { formatDate, formatTime } from '@/lib/utils'
import type { Appointment, AppointmentStatus } from '@/types/database'

export function AppointmentsPage() {
  const { isAdmin } = useAuth()
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const { data: appointments } = useQuery({
    queryKey: ['admin-appointments', statusFilter],
    queryFn: async () => {
      let q = supabase
        .from('appointments')
        .select('*, customers(name, phone), barbers(name), services(name, price)')
        .order('appointment_date', { ascending: false })
        .limit(100)
      if (statusFilter !== 'all') q = q.eq('status', statusFilter)
      const { data } = await q
      return data
    },
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold">{isAdmin ? 'Agendamentos' : 'Meus agendamentos'}</h1>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {(Object.keys(statusLabels) as AppointmentStatus[]).map((s) => (
              <SelectItem key={s} value={s}>{statusLabels[s]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Código</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Data</TableHead>
              <TableHead>Barbeiro</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {appointments?.map((a) => {
              const apt = a as Appointment & { customers: { name: string }; barbers: { name: string } }
              return (
                <TableRow key={apt.id}>
                  <TableCell className="font-mono text-xs">{apt.code}</TableCell>
                  <TableCell>{apt.customers?.name}</TableCell>
                  <TableCell>{formatDate(apt.appointment_date)} {formatTime(apt.start_time)}</TableCell>
                  <TableCell>{apt.barbers?.name}</TableCell>
                  <TableCell><Badge variant={statusBadgeVariant[apt.status]}>{statusLabels[apt.status]}</Badge></TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
