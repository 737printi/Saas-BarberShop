import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BadgeCheck,
  ChevronRight,
  LayoutDashboard,
  Shield,
  Sparkles,
  Users,
  Zap,
  CalendarDays,
  Smartphone,
} from 'lucide-react'
import { DashboardMockup } from '@/components/landing/DashboardMockup'
import { LandingSection, SectionLabel, SectionLead, SectionTitle } from '@/components/landing/LandingSection'
import { Button } from '@/components/ui/button'

const PRICING = {
  price: 'R$29,90',
  period: '/mês',
  title: 'Plano BarberLink',
  subtitle: 'Tudo que você precisa para rodar uma operação moderna.',
  features: [
    'Agendamentos ilimitados',
    'Múltiplos barbeiros e acessos individuais',
    'Dashboard administrativo e calendário',
    'Gestão de clientes e histórico',
    'Tema dark/light',
    'Suporte',
  ],
}

const BENEFITS = [
  {
    icon: CalendarDays,
    title: 'Agenda e agendamentos em tempo real',
    description: 'Controle centralizado: calendário, lista de agendamentos e status em uma visão clara.',
  },
  {
    icon: Users,
    title: 'Equipe com acessos individuais',
    description: 'Cada profissional acessa a própria agenda. Administrador com visão completa da operação.',
  },
  {
    icon: LayoutDashboard,
    title: 'Painel moderno e objetivo',
    description: 'Uma experiência premium, pensada para produtividade — sem ruído, sem excesso de telas.',
  },
  {
    icon: Smartphone,
    title: 'Mobile que parece app',
    description: 'Interface fluida e responsiva para trabalhar rápido, mesmo fora da barbearia.',
  },
]

const HOW_IT_WORKS = [
  { step: '01', title: 'Crie sua conta', description: 'Em poucos minutos você já tem acesso ao painel e ao calendário.' },
  { step: '02', title: 'Configure equipe e serviços', description: 'Cadastre barbeiros, defina horários e organize o catálogo.' },
  { step: '03', title: 'Publique seu link', description: 'Compartilhe o link de agendamento e acompanhe tudo pelo dashboard.' },
]

const HIGHLIGHTS = [
  { icon: Zap, label: 'Rápido no dia a dia', detail: 'Layouts enxutos e ações diretas.' },
  { icon: Sparkles, label: 'Identidade premium', detail: 'Design consistente em todo o produto.' },
  { icon: Shield, label: 'Acessos e privacidade', detail: 'Cada usuário vê o que precisa ver.' },
]

export function PublicHome() {
  return (
    <>
      <Helmet>
        <title>BarberLink — SaaS para gestão de barbearias</title>
        <meta
          name="description"
          content="BarberLink é um SaaS premium para barbearias: dashboard, calendário, equipe e agendamentos em um painel moderno. Comece gratuitamente."
        />
        <meta property="og:title" content="BarberLink" />
        <meta property="og:description" content="SaaS premium para gestão de barbearias." />
      </Helmet>

      {/* ——— Hero ——— */}
      <section className="relative overflow-hidden pt-8 pb-16 md:pt-12 md:pb-24">
        <div className="absolute inset-0 app-canvas pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-brand/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[300px] bg-mint/8 rounded-full blur-[80px] pointer-events-none" />

        <div className="container relative mx-auto px-5 max-w-6xl">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-xl"
            >
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-brand font-brand mb-5">
                BarberLink · Plataforma SaaS
              </p>
              <h1 className="text-[2.25rem] sm:text-4xl md:text-[2.75rem] lg:text-5xl font-semibold tracking-[-0.04em] leading-[1.08] font-brand">
                Gestão moderna para barbearias.
                <span className="block text-muted-foreground mt-1 font-sans font-medium text-[0.92em] tracking-[-0.02em]">
                  Calendário, equipe e agendamentos em um painel premium.
                </span>
              </h1>
              <p className="mt-6 text-[15px] md:text-lg text-muted-foreground leading-relaxed max-w-md">
                Uma plataforma feita para escalar: múltiplas barbearias, múltiplos profissionais e uma experiência
                consistente do site ao dashboard.
              </p>
              <div className="mt-10 flex flex-col sm:flex-row gap-3">
                <Button size="lg" className="rounded-full px-8 h-11" asChild>
                  <Link to="/cadastro">
                    Criar conta
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="rounded-full px-8 h-11" asChild>
                  <Link to="/admin/login">
                    Entrar
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
              <p className="mt-8 text-sm text-muted-foreground">
                Ideal para donos e gestores que querem mais organização e menos fricção.
              </p>
            </motion.div>

            <div className="lg:pl-4">
              <DashboardMockup />
            </div>
          </div>
        </div>
      </section>

      {/* ——— Benefícios ——— */}
      <LandingSection id="beneficios" muted>
        <div className="max-w-2xl">
          <SectionLabel>Produto</SectionLabel>
          <SectionTitle>Organize operação, equipe e agenda</SectionTitle>
          <SectionLead>
            BarberLink é uma plataforma SaaS para gestão de barbearias — com foco em produtividade, clareza e uma
            experiência premium.
          </SectionLead>
        </div>
        <div className="mt-14 grid sm:grid-cols-2 gap-5 lg:gap-6">
          {BENEFITS.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06, duration: 0.4 }}
              className="group rounded-2xl bg-card p-6 md:p-7 shadow-soft hover:shadow-elevated transition-all duration-300"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-muted text-brand mb-5 transition-transform duration-300 group-hover:scale-105">
                <item.icon className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <h3 className="text-[15px] font-semibold tracking-tight">{item.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.description}</p>
            </motion.div>
          ))}
        </div>
      </LandingSection>

      {/* ——— Preview do sistema ——— */}
      <LandingSection id="sistema">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div>
            <SectionLabel>Interface</SectionLabel>
            <SectionTitle>Prévia do produto (sem dados reais)</SectionTitle>
            <SectionLead>
              Uma visão de como o BarberLink se parece na prática: dashboard, calendário e listas — tudo com a mesma
              identidade do painel admin.
            </SectionLead>
            <ul className="mt-8 space-y-4">
              {['Dashboard com visão do dia', 'Calendário (dia/semana/mês)', 'Agendamentos com status e organização'].map(
                (text) => (
                  <li key={text} className="flex items-center gap-3 text-sm">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-muted">
                      <ChevronRight className="h-3 w-3 text-brand" />
                    </span>
                    {text}
                  </li>
                ),
              )}
            </ul>
          </div>
          <div className="grid gap-5">
            <DashboardMockup />
          </div>
        </div>
      </LandingSection>

      {/* ——— Como funciona ——— */}
      <LandingSection id="como-funciona" muted>
        <div className="text-center max-w-2xl mx-auto">
          <SectionLabel>Implementação</SectionLabel>
          <SectionTitle>Comece em minutos</SectionTitle>
          <SectionLead className="mx-auto">
            Um onboarding simples para colocar a operação no ar: conta, equipe, link — e o painel já começa a organizar
            tudo.
          </SectionLead>
        </div>
        <div className="mt-16 grid md:grid-cols-3 gap-8 md:gap-6">
          {HOW_IT_WORKS.map((item, i) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="relative text-center md:text-left"
            >
              <span className="font-brand text-4xl font-semibold text-brand/30">{item.step}</span>
              <h3 className="mt-4 text-lg font-semibold tracking-tight">{item.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.description}</p>
            </motion.div>
          ))}
        </div>
        <div className="mt-14 flex justify-center">
          <Button size="lg" className="rounded-full px-10" asChild>
            <Link to="/cadastro">Começar gratuitamente</Link>
          </Button>
        </div>
      </LandingSection>

      {/* ——— Diferenciais ——— */}
      <LandingSection>
        <div className="rounded-2xl bg-foreground text-background p-8 md:p-12 lg:p-14 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-brand/25 rounded-full blur-[100px] pointer-events-none" />
          <div className="relative grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-background/50 mb-3">BarberLink</p>
              <h2 className="text-2xl md:text-3xl font-semibold tracking-[-0.03em] font-brand leading-tight">
                Plataforma SaaS com experiência premium.
              </h2>
              <p className="mt-4 text-background/65 text-[15px] leading-relaxed max-w-md">
                Tipografia forte, espaçamento generoso e microinterações sutis — feito para uso diário por equipes.
              </p>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              {HIGHLIGHTS.map((d) => (
                <div key={d.label} className="rounded-xl bg-background/10 backdrop-blur-sm p-5">
                  <d.icon className="h-5 w-5 text-[oklch(0.72_0.18_264)] mb-3" />
                  <p className="font-medium text-sm">{d.label}</p>
                  <p className="mt-1 text-xs text-background/55">{d.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </LandingSection>

      {/* ——— Preços ——— */}
      <LandingSection id="precos" muted>
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">
          <div className="max-w-xl">
            <SectionLabel>Preços</SectionLabel>
            <SectionTitle>Um plano simples. Um produto premium.</SectionTitle>
            <SectionLead>
              Sem tabelas confusas. Um plano com tudo o que importa para você organizar agenda, equipe e clientes.
            </SectionLead>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Button size="lg" className="rounded-full px-10" asChild>
                <Link to="/cadastro">
                  Começar gratuitamente
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full px-10" asChild>
                <Link to="/admin/login">
                  Entrar
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-6 rounded-[2.5rem] bg-brand/10 blur-3xl opacity-70 pointer-events-none" />
            <div className="relative rounded-3xl bg-card shadow-elevated border border-border/35 overflow-hidden">
              <div className="p-7 md:p-8">
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-brand mb-2">
                  {PRICING.title}
                </p>
                <h3 className="text-xl font-semibold tracking-tight">{PRICING.subtitle}</h3>
                <div className="mt-6 flex items-end gap-2">
                  <span className="text-4xl font-semibold tracking-[-0.04em] font-brand">{PRICING.price}</span>
                  <span className="text-sm text-muted-foreground pb-1">{PRICING.period}</span>
                </div>

                <div className="mt-7 space-y-3">
                  {PRICING.features.map((f) => (
                    <div key={f} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-muted">
                        <BadgeCheck className="h-3.5 w-3.5 text-brand" />
                      </span>
                      <p className="text-sm text-muted-foreground leading-relaxed">{f}</p>
                    </div>
                  ))}
                </div>

                <Button className="mt-8 w-full rounded-full" size="lg" asChild>
                  <Link to="/cadastro">
                    Criar conta
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <p className="mt-4 text-xs text-muted-foreground text-center">
                  Cobrança mensal. Cancele quando quiser.
                </p>
              </div>
            </div>
          </div>
        </div>
      </LandingSection>

      {/* ——— CTA final ——— */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-5 max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-3xl bg-gradient-to-br from-brand via-brand to-[oklch(0.45_0.18_264)] p-10 md:p-14 text-brand-foreground shadow-elevated relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_0%,rgba(255,255,255,0.2),transparent_50%)] pointer-events-none" />
            <div className="relative">
              <h2 className="text-2xl md:text-3xl font-semibold tracking-[-0.03em] font-brand">
                Pronto para testar o BarberLink?
              </h2>
              <p className="mt-3 text-brand-foreground/80 text-[15px] max-w-md mx-auto">
                Crie sua conta, configure sua equipe e comece a organizar a operação em um painel premium.
              </p>
              <Button
                size="lg"
                className="mt-8 rounded-full bg-background text-foreground hover:bg-background/95 px-10 h-12"
                asChild
              >
                <Link to="/cadastro">
                  Começar gratuitamente
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <div className="mt-6 flex items-center justify-center gap-2 text-xs text-brand-foreground/70">
                <BadgeCheck className="h-4 w-4" />
                <span>Plano único · Dark/Light · Suporte</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  )
}
