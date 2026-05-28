export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show'
export type UserRole = 'admin' | 'staff' | 'barber'
export type NotificationType = 'confirmation' | 'reminder_24h' | 'reminder_1h' | 'cancellation' | 'reschedule'

export interface BarbershopSettings {
  id: string
  barbershop_id?: string
  name: string
  slug: string
  description: string | null
  logo_url: string | null
  banner_url: string | null
  address: string | null
  city: string | null
  phone: string | null
  whatsapp: string | null
  email: string | null
  instagram: string | null
  facebook: string | null
  website: string | null
  business_hours: Record<string, { open: string; close: string; active: boolean }>
  lunch_break: { start: string; end: string }
  slot_interval_minutes: number
  policies: string | null
  brand_colors: { primary: string; accent: string }
  timezone: string
  auto_confirm: boolean
}

export interface Barber {
  id: string
  name: string
  photo_url: string | null
  specialty: string | null
  description: string | null
  commission_rate: number
  active: boolean
  sort_order: number
  user_id?: string | null
}

export interface Service {
  id: string
  name: string
  description: string | null
  duration_minutes: number
  price: number
  image_url: string | null
  active: boolean
  is_combo: boolean
  variable_duration: boolean
  sort_order: number
}

export interface Customer {
  id: string
  name: string
  phone: string
  phone_normalized: string
  email: string | null
  vip: boolean
  notes: string | null
  tags: string[]
  visit_count: number
  birthday: string | null
  created_at: string
}

export interface Appointment {
  id: string
  code: string
  customer_id: string
  barber_id: string
  service_id: string
  appointment_date: string
  start_time: string
  end_time: string
  status: AppointmentStatus
  notes: string | null
  source: string
  created_at: string
  customers?: Customer
  barbers?: Barber
  services?: Service
}

export interface Review {
  id: string
  customer_name: string
  rating: number
  comment: string | null
  featured: boolean
  created_at: string
}

export interface GalleryImage {
  id: string
  url: string
  caption: string | null
  sort_order: number
}

export interface Notification {
  id: string
  appointment_id: string | null
  type: NotificationType
  channel: string
  message_preview: string | null
  wa_me_url: string | null
  status: 'pending' | 'sent' | 'failed'
  scheduled_for: string | null
  sent_at: string | null
  created_at: string
}

export interface Profile {
  id: string
  full_name: string
  role: UserRole
  avatar_url: string | null
  barber_id?: string | null
  barbershop_id?: string | null
}

export interface BookingState {
  serviceId: string | null
  barberId: string | null
  date: string | null
  time: string | null
  customerName: string
  customerPhone: string
  customerEmail: string
}
