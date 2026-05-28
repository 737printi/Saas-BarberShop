import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'

export function GlobalSearch() {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const navigate = useNavigate()

  const { data: results } = useQuery({
    queryKey: ['global-search', q],
    enabled: open && q.length >= 2,
    queryFn: async () => {
      const [customers, appointments] = await Promise.all([
        supabase.from('customers').select('id, name, phone').ilike('name', `%${q}%`).limit(5),
        supabase.from('appointments').select('id, code').ilike('code', `%${q}%`).limit(5),
      ])
      return {
        customers: customers.data ?? [],
        appointments: appointments.data ?? [],
      }
    },
  })

  return (
    <>
      <Button variant="outline" size="sm" className="gap-2 text-muted-foreground" onClick={() => setOpen(true)}>
        <Search className="h-4 w-4" />
        <span className="hidden sm:inline">Buscar...</span>
        <kbd className="hidden rounded border px-1 text-xs md:inline">⌘K</kbd>
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Busca global</DialogTitle>
          </DialogHeader>
          <Input
            placeholder="Cliente, telefone ou código..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoFocus
          />
          <div className="max-h-64 space-y-4 overflow-auto">
            {results?.customers?.map((c) => (
              <button
                key={c.id}
                type="button"
                className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-muted"
                onClick={() => {
                  navigate(`/admin/clientes?highlight=${c.id}`)
                  setOpen(false)
                }}
              >
                <span className="font-medium">{c.name}</span>
                <span className="ml-2 text-muted-foreground">{c.phone}</span>
              </button>
            ))}
            {results?.appointments?.map((a) => (
              <button
                key={a.id}
                type="button"
                className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-muted"
                onClick={() => {
                  navigate(`/admin/agendamentos?code=${a.code}`)
                  setOpen(false)
                }}
              >
                Agendamento <span className="font-mono">{a.code}</span>
              </button>
            ))}
            {q.length >= 2 && !results?.customers?.length && !results?.appointments?.length && (
              <p className="py-4 text-center text-sm text-muted-foreground">Nenhum resultado</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
