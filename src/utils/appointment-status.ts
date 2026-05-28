import type { AppointmentStatus } from '@/types/database'

export const statusLabels: Record<AppointmentStatus, string> = {
  pending: 'Aguardando',
  confirmed: 'Confirmado',
  completed: 'Concluído',
  cancelled: 'Cancelado',
  no_show: 'Não compareceu',
}

export const statusColors: Record<AppointmentStatus, string> = {
  pending: 'bg-amber-500',
  confirmed: 'bg-blue-500',
  completed: 'bg-emerald-500',
  cancelled: 'bg-gray-400',
  no_show: 'bg-red-500',
}

export const statusBadgeVariant: Record<AppointmentStatus, 'warning' | 'default' | 'success' | 'secondary' | 'destructive'> = {
  pending: 'warning',
  confirmed: 'default',
  completed: 'success',
  cancelled: 'secondary',
  no_show: 'destructive',
}
