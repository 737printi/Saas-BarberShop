import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )

    const now = new Date()
    const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000)
    const in1h = new Date(now.getTime() + 60 * 60 * 1000)
    const windowMs = 15 * 60 * 1000

    const { data: appointments } = await supabase
      .from('appointments')
      .select('id, code, appointment_date, start_time, customers(name, phone), barbers(name), services(name)')
      .in('status', ['pending', 'confirmed'])
      .gte('appointment_date', now.toISOString().slice(0, 10))

    let created = 0

    for (const apt of appointments ?? []) {
      const start = new Date(`${apt.appointment_date}T${apt.start_time}`)
      const diff = start.getTime() - now.getTime()

      const types: { type: string; hours: number }[] = []
      if (Math.abs(diff - 24 * 60 * 60 * 1000) < windowMs) types.push({ type: 'reminder_24h', hours: 24 })
      if (Math.abs(diff - 60 * 60 * 1000) < windowMs) types.push({ type: 'reminder_1h', hours: 1 })

      for (const t of types) {
        const { data: existing } = await supabase
          .from('notifications')
          .select('id')
          .eq('appointment_id', apt.id)
          .eq('type', t.type)
          .maybeSingle()

        if (existing) continue

        const customer = apt.customers as { name: string; phone: string }
        const message = `Lembrete ${t.hours}h: ${customer?.name}, horário ${apt.appointment_date} ${String(apt.start_time).slice(0, 5)}. Código ${apt.code}`

        await supabase.from('notifications').insert({
          appointment_id: apt.id,
          type: t.type,
          message_preview: message,
          status: 'pending',
          scheduled_for: now.toISOString(),
        })
        created++
      }
    }

    return new Response(JSON.stringify({ created }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
