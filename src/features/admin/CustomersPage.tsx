import { useQuery } from '@tanstack/react-query'
import { Users, Crown } from 'lucide-react'
import { supabase } from '@/lib/supabase/client'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { EmptyState } from '@/components/EmptyState'
import type { Customer } from '@/types/database'

export function CustomersPage() {
  const { data: customers } = useQuery({
    queryKey: ['admin-customers'],
    queryFn: async () => {
      const { data } = await supabase.from('customers').select('*').order('visit_count', { ascending: false })
      return data as Customer[]
    },
  })

  const { data: birthdays } = useQuery({
    queryKey: ['birthdays-month'],
    queryFn: async () => {
      const month = new Date().getMonth() + 1
      const { data } = await supabase.from('customers').select('*').not('birthday', 'is', null)
      return (data as Customer[]).filter((c) => c.birthday && new Date(c.birthday).getMonth() + 1 === month)
    },
  })

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Clientes</h1>

      {birthdays && birthdays.length > 0 && (
        <Card className="p-4 border-border bg-muted/50">
          <p className="font-medium flex items-center gap-2"><Crown className="h-4 w-4" /> Aniversariantes do mês</p>
          <p className="text-sm text-muted-foreground mt-1">{birthdays.map((c) => c.name).join(', ')}</p>
        </Card>
      )}

      {customers?.length ? (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Telefone</TableHead>
                <TableHead>Visitas</TableHead>
                <TableHead>Tags</TableHead>
                <TableHead>VIP</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell>{c.phone}</TableCell>
                  <TableCell>{c.visit_count}</TableCell>
                  <TableCell className="flex flex-wrap gap-1">
                    {c.tags?.map((t) => <Badge key={t} variant="secondary">{t}</Badge>)}
                  </TableCell>
                  <TableCell>{c.vip ? '⭐' : '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : (
        <EmptyState icon={Users} title="Nenhum cliente" description="Clientes são criados automaticamente nos agendamentos." />
      )}
    </div>
  )
}
