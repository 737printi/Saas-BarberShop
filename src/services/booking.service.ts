import { supabase } from '@/lib/supabase/client'

export async function listPublicServices(slug: string) {
  const { data, error } = await supabase.rpc('list_public_services', { p_slug: slug })
  if (error) throw error
  return data as any[]
}

export async function listPublicBarbersForService(slug: string, serviceId: string) {
  const { data, error } = await supabase.rpc('list_public_barbers_for_service', { p_slug: slug, p_service_id: serviceId })
  if (error) throw error
  return data as any[]
}

export async function fetchAvailableSlots(slug: string, barberId: string, serviceId: string, date: string) {
  const { data, error } = await supabase.rpc('get_available_slots', {
    p_slug: slug,
    p_barber_id: barberId,
    p_service_id: serviceId,
    p_date: date,
  })
  if (error) throw error
  return (data as { slot_time: string }[]).map((s) => s.slot_time.slice(0, 5))
}

export async function createPublicAppointment(params: {
  slug: string
  barberId: string
  serviceId: string
  date: string
  startTime: string
  customerName: string
  customerPhone: string
  customerEmail?: string
}) {
  const { data, error } = await supabase.rpc('create_public_appointment', {
    p_slug: params.slug,
    p_barber_id: params.barberId,
    p_service_id: params.serviceId,
    p_date: params.date,
    p_start_time: params.startTime,
    p_customer_name: params.customerName,
    p_customer_phone: params.customerPhone,
    p_customer_email: params.customerEmail || null,
  })
  if (error) throw error
  return data as {
    id: string
    code: string
    status: string
    appointment_date: string
    start_time: string
    end_time: string
  }
}

export async function getAppointmentPublic(slug: string, code: string, phone: string) {
  const { data, error } = await supabase.rpc('get_appointment_public', {
    p_slug: slug,
    p_code: code,
    p_phone: phone,
  })
  if (error) throw error
  return data
}

export async function cancelAppointment(slug: string, code: string, phone: string) {
  const { data, error } = await supabase.rpc('cancel_appointment_by_code', {
    p_slug: slug,
    p_code: code,
    p_phone: phone,
  })
  if (error) throw error
  return data as boolean
}
