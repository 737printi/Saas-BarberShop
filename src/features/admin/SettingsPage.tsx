import { useEffect, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useSettings } from '@/hooks/useSettings'
import type { BarbershopSettings } from '@/types/database'

export function SettingsPage() {
  const { data: settings, isLoading } = useSettings()
  const queryClient = useQueryClient()
  const [form, setForm] = useState<Partial<BarbershopSettings>>({})

  useEffect(() => {
    if (settings) setForm(settings)
  }, [settings])

  const save = useMutation({
    mutationFn: async () => {
      if (!settings?.id) return
      const { error } = await supabase.from('barbershop_settings').update({
        name: form.name,
        description: form.description,
        address: form.address,
        city: form.city,
        phone: form.phone,
        whatsapp: form.whatsapp,
        email: form.email,
        instagram: form.instagram,
        logo_url: form.logo_url,
        banner_url: form.banner_url,
        policies: form.policies,
        slot_interval_minutes: form.slot_interval_minutes,
        brand_colors: form.brand_colors,
      }).eq('id', settings.id)
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Configurações salvas')
      queryClient.invalidateQueries({ queryKey: ['settings'] })
    },
    onError: () => toast.error('Erro ao salvar'),
  })

  if (isLoading) return <p>Carregando...</p>

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold">Configurações</h1>

      <Card>
        <CardHeader><CardTitle>Barbearia</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div><Label>Nome</Label><Input value={form.name ?? ''} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" /></div>
          <div><Label>Descrição</Label><Textarea value={form.description ?? ''} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1" /></div>
          <div><Label>Endereço</Label><Input value={form.address ?? ''} onChange={(e) => setForm({ ...form, address: e.target.value })} className="mt-1" /></div>
          <div><Label>Cidade</Label><Input value={form.city ?? ''} onChange={(e) => setForm({ ...form, city: e.target.value })} className="mt-1" /></div>
          <div><Label>Telefone</Label><Input value={form.phone ?? ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1" /></div>
          <div><Label>Instagram</Label><Input value={form.instagram ?? ''} onChange={(e) => setForm({ ...form, instagram: e.target.value })} className="mt-1" /></div>
          <div><Label>Logo URL</Label><Input value={form.logo_url ?? ''} onChange={(e) => setForm({ ...form, logo_url: e.target.value })} className="mt-1" /></div>
          <div><Label>Banner URL</Label><Input value={form.banner_url ?? ''} onChange={(e) => setForm({ ...form, banner_url: e.target.value })} className="mt-1" /></div>
          <div><Label>Intervalo entre slots (min)</Label><Input type="number" value={form.slot_interval_minutes ?? 30} onChange={(e) => setForm({ ...form, slot_interval_minutes: Number(e.target.value) })} className="mt-1" /></div>
          <div><Label>Políticas</Label><Textarea value={form.policies ?? ''} onChange={(e) => setForm({ ...form, policies: e.target.value })} className="mt-1" /></div>
          <Button onClick={() => save.mutate()} disabled={save.isPending}>Salvar alterações</Button>
        </CardContent>
      </Card>
    </div>
  )
}
