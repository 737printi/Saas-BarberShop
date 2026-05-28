import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, Pencil, Trash2, Scissors } from 'lucide-react'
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
import { formatCurrency } from '@/lib/utils'
import type { Service } from '@/types/database'

export function ServicesPage() {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Service | null>(null)
  const [form, setForm] = useState({ name: '', description: '', duration_minutes: 30, price: 0, active: true })

  const { data: services } = useQuery({
    queryKey: ['admin-services'],
    queryFn: async () => {
      const { data } = await supabase.from('services').select('*').order('sort_order')
      return data as Service[]
    },
  })

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editing) {
        const { error } = await supabase.from('services').update(form).eq('id', editing.id)
        if (error) throw error
      } else {
        const { data: created, error: createError } = await supabase
          .from('services')
          .insert(form)
          .select('id')
          .single()
        if (createError) throw createError

        // Ao criar um serviço, vincula automaticamente a todos os barbeiros ativos do tenant
        const { data: barbers, error: barbersError } = await supabase.from('barbers').select('id').eq('active', true)
        if (barbersError) throw barbersError
        if (barbers?.length) {
          const { error: linkError } = await supabase.from('barber_services').insert(
            barbers.map((b) => ({ barber_id: b.id, service_id: created.id })),
            { defaultToNull: false },
          )
          if (linkError) throw linkError
        }
      }
    },
    onSuccess: () => {
      toast.success('Serviço salvo')
      queryClient.invalidateQueries({ queryKey: ['admin-services'] })
      setOpen(false)
    },
    onError: (e: Error) => toast.error(e.message || 'Erro ao salvar serviço'),
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Serviços</h1>
        <Button onClick={() => { setEditing(null); setForm({ name: '', description: '', duration_minutes: 30, price: 0, active: true }); setOpen(true) }}>
          <Plus className="h-4 w-4 mr-1" /> Novo
        </Button>
      </div>

      {services?.length ? (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Duração</TableHead>
                <TableHead>Preço</TableHead>
                <TableHead>Ativo</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {services.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">{s.name}</TableCell>
                  <TableCell>{s.duration_minutes} min</TableCell>
                  <TableCell>{formatCurrency(Number(s.price))}</TableCell>
                  <TableCell>{s.active ? 'Sim' : 'Não'}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" onClick={() => { setEditing(s); setForm({ name: s.name, description: s.description ?? '', duration_minutes: s.duration_minutes, price: Number(s.price), active: s.active }); setOpen(true) }}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => supabase.from('services').delete().eq('id', s.id).then(() => queryClient.invalidateQueries({ queryKey: ['admin-services'] }))}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : (
        <EmptyState icon={Scissors} title="Nenhum serviço" description="Cadastre os serviços oferecidos." actionLabel="Novo serviço" onAction={() => setOpen(true)} />
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Editar' : 'Novo'} serviço</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Nome</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" /></div>
            <div><Label>Descrição</Label><Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Duração (min)</Label><Input type="number" value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: Number(e.target.value) })} className="mt-1" /></div>
              <div><Label>Preço</Label><Input type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="mt-1" /></div>
            </div>
            <div className="flex items-center gap-2"><Switch checked={form.active} onCheckedChange={(v) => setForm({ ...form, active: v })} /><Label>Ativo</Label></div>
          </div>
          <DialogFooter><Button onClick={() => saveMutation.mutate()}>Salvar</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
