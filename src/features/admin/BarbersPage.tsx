import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { EmptyState } from '@/components/EmptyState'
import { UserCircle } from 'lucide-react'
import type { Barber } from '@/types/database'

type BarberForm = {
  name: string
  specialty: string
  description: string
  commission_rate: number
  active: boolean
  photo_url: string
  email: string
  password: string
}

const emptyForm: BarberForm = {
  name: '',
  specialty: '',
  description: '',
  commission_rate: 40,
  active: true,
  photo_url: '',
  email: '',
  password: '',
}

export function BarbersPage() {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Barber | null>(null)
  const [form, setForm] = useState<BarberForm>(emptyForm)

  const { data: barbers, isLoading } = useQuery({
    queryKey: ['admin-barbers'],
    queryFn: async () => {
      const { data, error } = await supabase.from('barbers').select('*').order('sort_order')
      if (error) throw error
      return data as Barber[]
    },
  })

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editing?.id) {
        const { error } = await supabase
          .from('barbers')
          .update({
            name: form.name,
            specialty: form.specialty,
            description: form.description,
            commission_rate: form.commission_rate,
            active: form.active,
            photo_url: form.photo_url || null,
          })
          .eq('id', editing.id)
        if (error) throw error
        return
      }

      const { data: barber, error: barberError } = await supabase
        .from('barbers')
        .insert({
          name: form.name,
          specialty: form.specialty,
          description: form.description,
          commission_rate: form.commission_rate,
          active: form.active,
          photo_url: form.photo_url || null,
        })
        .select('id')
        .single()

      if (barberError) throw barberError

      if (form.email && form.password) {
        const { error: authError } = await supabase.rpc('admin_create_barber_account', {
          p_barber_id: barber.id,
          p_email: form.email,
          p_password: form.password,
        })
        if (authError) throw authError
      }

      const days = [1, 2, 3, 4, 5, 6]
      await supabase.from('barber_schedules').insert(
        days.map((dow) => ({
          barber_id: barber.id,
          day_of_week: dow,
          start_time: '09:00',
          end_time: dow === 6 ? '17:00' : '19:00',
        })),
      )

      const { data: services } = await supabase.from('services').select('id').eq('active', true)
      if (services?.length) {
        await supabase.from('barber_services').insert(
          services.map((s) => ({ barber_id: barber.id, service_id: s.id })),
        )
      }
    },
    onSuccess: () => {
      toast.success(editing ? 'Barbeiro atualizado' : 'Barbeiro criado com acesso individual')
      queryClient.invalidateQueries({ queryKey: ['admin-barbers'] })
      setOpen(false)
    },
    onError: (e: Error) => toast.error(e.message || 'Erro ao salvar'),
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('barbers').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Barbeiro removido')
      queryClient.invalidateQueries({ queryKey: ['admin-barbers'] })
    },
    onError: (e: Error) => toast.error('Não foi possível remover. Verifique agendamentos vinculados.'),
  })

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setOpen(true)
  }

  const openEdit = (b: Barber) => {
    setEditing(b)
    setForm({
      name: b.name,
      specialty: b.specialty ?? '',
      description: b.description ?? '',
      commission_rate: b.commission_rate,
      active: b.active,
      photo_url: b.photo_url ?? '',
      email: '',
      password: '',
    })
    setOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Barbeiros</h1>
          <p className="text-sm text-muted-foreground">Cadastre barbeiros reais com login individual</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-1" /> Novo barbeiro
        </Button>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground text-sm">Carregando...</p>
      ) : barbers?.length ? (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Especialidade</TableHead>
                <TableHead>Comissão</TableHead>
                <TableHead>Acesso</TableHead>
                <TableHead>Ativo</TableHead>
                <TableHead className="w-24" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {barbers.map((b) => (
                <TableRow key={b.id}>
                  <TableCell className="font-medium">{b.name}</TableCell>
                  <TableCell>{b.specialty ?? '—'}</TableCell>
                  <TableCell>{b.commission_rate}%</TableCell>
                  <TableCell>{b.user_id ? 'Vinculado' : 'Sem login'}</TableCell>
                  <TableCell>{b.active ? 'Sim' : 'Não'}</TableCell>
                  <TableCell className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(b)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(b.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : (
        <EmptyState
          icon={UserCircle}
          title="Nenhum barbeiro cadastrado"
          description="Crie o primeiro barbeiro com e-mail e senha para acesso ao painel."
          actionLabel="Novo barbeiro"
          onAction={openCreate}
        />
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar barbeiro' : 'Novo barbeiro'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Nome *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Especialidade</Label>
              <Input value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Foto URL</Label>
              <Input value={form.photo_url} onChange={(e) => setForm({ ...form, photo_url: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Comissão %</Label>
              <Input type="number" value={form.commission_rate} onChange={(e) => setForm({ ...form, commission_rate: Number(e.target.value) })} className="mt-1" />
            </div>
            {!editing && (
              <>
                <div className="border-t pt-4">
                  <p className="text-sm font-medium mb-2">Acesso ao painel</p>
                  <div className="space-y-3">
                    <div>
                      <Label>E-mail de login *</Label>
                      <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1" />
                    </div>
                    <div>
                      <Label>Senha *</Label>
                      <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="mt-1" />
                    </div>
                  </div>
                </div>
              </>
            )}
            <div className="flex items-center gap-2">
              <Switch checked={form.active} onCheckedChange={(v) => setForm({ ...form, active: v })} />
              <Label>Ativo na agenda pública</Label>
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={() => saveMutation.mutate()}
              disabled={!form.name || (!editing && (!form.email || !form.password)) || saveMutation.isPending}
            >
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
