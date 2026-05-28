import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Building2, Check, KeyRound, Mail, Phone, Rocket, User } from 'lucide-react'
import { toast } from 'sonner'
import { Logo } from '@/components/brand/Logo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabase/client'

export function SignupPage() {
  const [company, setCompany] = useState('')
  const [slug, setSlug] = useState('')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [checkingSlug, setCheckingSlug] = useState(false)
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null)
  const [loading, setLoading] = useState(false)

  const normalizedSlug = useMemo(() => {
    return slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
  }, [slug])

  const canSubmit = useMemo(() => {
    return (
      company.trim().length >= 2 &&
      fullName.trim().length >= 2 &&
      email.trim().includes('@') &&
      password.length >= 6 &&
      normalizedSlug.length >= 3 &&
      slugAvailable === true
    )
  }, [company, fullName, email, password, normalizedSlug, slugAvailable])

  const checkSlug = async () => {
    if (normalizedSlug.length < 3) {
      setSlugAvailable(null)
      return
    }
    setCheckingSlug(true)
    try {
      const { data, error } = await supabase.rpc('get_barbershop_id_by_slug', { p_slug: normalizedSlug })
      if (error) throw error
      setSlugAvailable(!data)
    } catch (e) {
      setSlugAvailable(null)
      toast.error(e instanceof Error ? e.message : 'Erro ao validar slug')
    } finally {
      setCheckingSlug(false)
    }
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!canSubmit) return
    setLoading(true)
    try {
      // 1) sign up
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            role: 'admin',
          },
        },
      })
      if (signUpError) throw signUpError

      // 2) if session not returned, user likely needs email confirmation (project setting)
      if (!signUpData.session) {
        toast.message('Conta criada. Confirme seu e-mail para ativar o acesso.')
        setSubmitted(true)
        return
      }

      // 3) create tenant + assign admin
      const { data: shopId, error: createError } = await supabase.rpc('create_barbershop_and_admin', {
        p_name: company.trim(),
        p_slug: normalizedSlug,
        p_full_name: fullName.trim(),
      })
      if (createError) throw createError

      if (!shopId) throw new Error('Não foi possível criar a barbearia')

      toast.success('Conta criada! Bem-vindo ao BarberLink.')
      setSubmitted(true)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Erro ao criar conta')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>Criar conta — BarberLink</title>
        <meta
          name="description"
          content="Crie sua conta no BarberLink e teste a plataforma. Uma experiência premium para gestão de barbearias."
        />
      </Helmet>

      <div className="app-canvas">
        <div className="container mx-auto px-5 max-w-6xl py-12 md:py-16">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            <div className="max-w-xl">
              <Logo size="xl" />
              <p className="mt-6 text-[11px] font-medium uppercase tracking-[0.14em] text-brand">
                Criar conta
              </p>
              <h1 className="mt-4 text-3xl md:text-4xl font-semibold tracking-[-0.04em] font-brand leading-[1.08]">
                Coloque sua operação no ar em minutos.
              </h1>
              <p className="mt-5 text-[15px] md:text-base text-muted-foreground leading-relaxed">
                Crie sua barbearia no BarberLink e já comece com um painel premium, agenda real e equipe com acessos
                individuais.
              </p>

              <div className="mt-10 grid gap-4">
                {[
                  'Agendamentos ilimitados · R$29,90/mês',
                  'Equipe com acessos individuais',
                  'Dashboard + calendário premium',
                  'Tema dark/light',
                ].map((t) => (
                  <div key={t} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-muted">
                      <Check className="h-3.5 w-3.5 text-brand" />
                    </span>
                    <p className="text-sm text-muted-foreground">{t}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-6 rounded-[2.5rem] bg-brand/10 blur-3xl opacity-70 pointer-events-none" />

              <div className="relative rounded-3xl bg-card shadow-elevated border border-border/35 p-7 md:p-8">
                {!submitted ? (
                  <form onSubmit={submit} className="space-y-5">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Seu nome</Label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="fullName"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Ex.: Carlos Silva"
                          className="pl-11"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="company">Nome da barbearia</Label>
                      <div className="relative">
                        <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="company"
                          value={company}
                          onChange={(e) => setCompany(e.target.value)}
                          placeholder="Ex.: BarberLink Downtown"
                          className="pl-11"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="slug">Slug (link público)</Label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                          /
                        </span>
                        <Input
                          id="slug"
                          value={slug}
                          onChange={(e) => {
                            setSlug(e.target.value)
                            setSlugAvailable(null)
                          }}
                          onBlur={checkSlug}
                          placeholder="minha-barbearia"
                          className="pl-9"
                          required
                        />
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        Seu link de agendamento ficará assim: <span className="text-foreground/80">/{normalizedSlug}/agendar</span>
                      </p>
                      {slugAvailable === false && (
                        <p className="text-[11px] text-destructive">Esse slug já está em uso. Escolha outro.</p>
                      )}
                      {slugAvailable === true && (
                        <p className="text-[11px] text-foreground/70">Slug disponível.</p>
                      )}
                      {checkingSlug && <p className="text-[11px] text-muted-foreground">Validando slug…</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">E-mail</Label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="voce@barbearia.com"
                          className="pl-11"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">Senha</Label>
                      <div className="relative">
                        <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="password"
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Mínimo 6 caracteres"
                          className="pl-11"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">WhatsApp (opcional)</Label>
                      <div className="relative">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="phone"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="(11) 99999-9999"
                          className="pl-11"
                        />
                      </div>
                    </div>
                    <Button size="lg" className="w-full rounded-full" disabled={!canSubmit || loading}>
                      <Rocket className="h-4 w-4" />
                      {loading ? 'Criando…' : 'Começar gratuitamente'}
                    </Button>
                    <p className="text-xs text-muted-foreground text-center">
                      Ao continuar, você concorda em receber comunicações sobre seu acesso.
                    </p>
                  </form>
                ) : (
                  <div className="space-y-3 text-center py-6">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-muted">
                      <Check className="h-5 w-5 text-brand" />
                    </div>
                    <h2 className="text-xl font-semibold tracking-tight">Recebido.</h2>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Sua conta foi criada. Se o projeto exigir confirmação de e-mail, ative seu acesso pelo link enviado.
                    </p>
                    <div className="pt-4">
                      <Button size="lg" className="rounded-full px-10" asChild>
                        <Link to="/admin/login">Entrar no painel</Link>
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

