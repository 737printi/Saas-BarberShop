import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase/client'
import { useAuth } from '@/hooks/useAuth'
import { useBarberScope } from '@/hooks/useBarberScope'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import type { Barber } from '@/types/database'

export function BarberProfilePage() {
  const { isAdmin } = useAuth()
  const { barberId, isLoading: scopeLoading } = useBarberScope()
  const queryClient = useQueryClient()
  const [form, setForm] = useState({ name: '', specialty: '', photo_url: '' })

  const { data: barber, isLoading: profileLoading } = useQuery({
    queryKey: ['my-barber-profile', barberId],
    enabled: !!barberId,
    queryFn: async () => {
      const { data, error } = await supabase.from('barbers').select('*').eq('id', barberId!).single()
      if (error) throw error
      return data as Barber
    },
  })

  useEffect(() => {
    if (barber) {
      setForm({
        name: barber.name,
        specialty: barber.specialty ?? '',
        photo_url: barber.photo_url ?? '',
      })
    }
  }, [barber])

  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from('barbers')
        .update({
          name: form.name,
          specialty: form.specialty,
          photo_url: form.photo_url || null,
        })
        .eq('id', barberId!)
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Perfil atualizado')
      queryClient.invalidateQueries({ queryKey: ['my-barber-profile'] })
    },
    onError: (e: Error) => toast.error(e.message || 'Erro ao salvar'),
  })

  if (isAdmin) {
    return <Navigate to="/admin/configuracoes" replace />
  }

  if (scopeLoading || profileLoading) {
    return <Skeleton className="h-64 w-full max-w-lg" />
  }

  if (!barberId) {
    return (
      <div className="max-w-lg space-y-4">
        <h1 className="text-2xl font-bold">Meu perfil</h1>
        <Card className="p-6">
          <p className="text-muted-foreground text-sm">
            Seu usuário ainda não está vinculado a um barbeiro. Peça ao administrador para recriar ou
            vincular seu acesso em Barbeiros.
          </p>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Meu perfil</h1>
        <p className="text-muted-foreground text-sm">Atualize suas informações profissionais</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Dados do barbeiro</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Nome</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" />
          </div>
          <div>
            <Label>Especialidade</Label>
            <Input
              value={form.specialty}
              onChange={(e) => setForm({ ...form, specialty: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <Label>Foto URL</Label>
            <Input
              value={form.photo_url}
              onChange={(e) => setForm({ ...form, photo_url: e.target.value })}
              className="mt-1"
            />
          </div>
          <Button onClick={() => save.mutate()} disabled={save.isPending}>
            Salvar alterações
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
