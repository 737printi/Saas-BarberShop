const appUrl = import.meta.env.VITE_APP_URL || 'http://localhost:3000'
const defaultWhatsApp = import.meta.env.VITE_WHATSAPP_BARBEARIA || '5511999999999'

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

export interface AppointmentMessageData {
  code: string
  slug?: string
  customerName: string
  date: string
  time: string
  barberName: string
  serviceName: string
  barbershopName: string
  address?: string
}

export function confirmationMessage(data: AppointmentMessageData): string {
  const slug = data.slug ?? 'barbearia-premium'
  return `Olá ${data.customerName}! ✂️ Seu agendamento na ${data.barbershopName} foi confirmado.

📋 Código: ${data.code}
📅 Data: ${data.date}
🕐 Horário: ${data.time}
💈 Barbeiro: ${data.barberName}
✨ Serviço: ${data.serviceName}
${data.address ? `📍 ${data.address}` : ''}

Gerenciar: ${appUrl}/${slug}/agendamento/${data.code}`
}

export function reminderMessage(data: AppointmentMessageData, hours: number): string {
  return `Lembrete ${hours}h ⏰ — ${data.barbershopName}

Olá ${data.customerName}, seu horário é ${data.date} às ${data.time} com ${data.barberName} (${data.serviceName}).

Código: ${data.code}`
}

export function cancellationMessage(data: AppointmentMessageData): string {
  const slug = data.slug ?? 'barbearia-premium'
  return `Agendamento ${data.code} cancelado na ${data.barbershopName}. Para reagendar: ${appUrl}/${slug}/agendar`
}

export function getBarbershopWhatsAppUrl(message: string, phone = defaultWhatsApp): string {
  return buildWhatsAppUrl(phone, message)
}
