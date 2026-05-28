import { parse } from 'date-fns'

export function parseAppointmentDateTime(date: string, time: string): Date {
  const normalizedTime = (time ?? '00:00').slice(0, 5)
  return parse(`${date} ${normalizedTime}`, 'yyyy-MM-dd HH:mm', new Date())
}
