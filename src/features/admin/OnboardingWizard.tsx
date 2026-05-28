import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'

const STEPS = ['Dados', 'Horários', 'Equipe', 'Visual', 'Concluir']

export function OnboardingWizard() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [name, setName] = useState('Minha Barbearia')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')

  const finish = async () => {
    await supabase.from('barbershop_settings').update({ name, phone, address }).neq('id', '00000000-0000-0000-0000-000000000000')
    const { data: settings } = await supabase.from('barbershop_settings').select('id').limit(1).single()
    if (settings) {
      await supabase.from('barbershop_settings').update({ name, phone, address }).eq('id', settings.id)
    }
    await supabase.from('onboarding_state').update({ completed: true, current_step: 5 }).neq('id', '00000000-0000-0000-0000-000000000000')
    const { data: onboarding } = await supabase.from('onboarding_state').select('id').limit(1).single()
    if (onboarding) {
      await supabase.from('onboarding_state').update({ completed: true, current_step: 5 }).eq('id', onboarding.id)
    }
    toast.success('Configuração concluída!')
    navigate('/admin')
  }

  return (
    <div className="mx-auto max-w-lg py-12 px-4">
      <h1 className="text-2xl font-bold mb-2">Bem-vindo!</h1>
      <p className="text-muted-foreground mb-6">Configure sua barbearia em poucos passos.</p>
      <Progress value={((step + 1) / STEPS.length) * 100} className="mb-8" />

      <Card>
        <CardHeader><CardTitle>{STEPS[step]}</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {step === 0 && (
            <>
              <div><Label>Nome da barbearia</Label><Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1" /></div>
              <div><Label>Telefone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1" /></div>
              <div><Label>Endereço</Label><Input value={address} onChange={(e) => setAddress(e.target.value)} className="mt-1" /></div>
            </>
          )}
          {step === 1 && <p className="text-sm text-muted-foreground">Horários padrão 09h–19h com almoço 12h–13h já configurados. Ajuste em Configurações depois.</p>}
          {step === 2 && <p className="text-sm text-muted-foreground">Cadastre barbeiros e serviços nas seções correspondentes após concluir.</p>}
          {step === 3 && <p className="text-sm text-muted-foreground">Adicione logo e banner em Configurações para personalizar a landing page.</p>}
          {step === 4 && <p className="text-center py-4">Tudo pronto para começar!</p>}
        </CardContent>
      </Card>

      <div className="mt-6 flex justify-between">
        <Button variant="outline" disabled={step === 0} onClick={() => setStep(step - 1)}>Voltar</Button>
        <Button onClick={() => (step < STEPS.length - 1 ? setStep(step + 1) : finish())}>
          {step < STEPS.length - 1 ? 'Próximo' : 'Concluir'}
        </Button>
      </div>
    </div>
  )
}
