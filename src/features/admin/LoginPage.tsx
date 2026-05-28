import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Loader2, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { Logo } from '@/components/brand/Logo'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ThemeToggle } from '@/components/ThemeToggle'

export function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await signIn(email, password)
    setLoading(false)
    if (error) {
      const msg = error.message?.toLowerCase() ?? ''
      if (msg.includes('email not confirmed')) {
        toast.error('E-mail ainda não confirmado. Peça ao administrador para reenviar o acesso.')
      } else if (msg.includes('invalid login')) {
        toast.error('E-mail ou senha incorretos')
      } else {
        toast.error(error.message || 'Não foi possível entrar. Tente novamente.')
      }
      return
    }
    toast.success('Bem-vindo ao BarberLink')
    navigate('/admin')
  }

  return (
    <>
      <Helmet>
        <title>Entrar — BarberLink</title>
      </Helmet>
      <div className="flex min-h-screen">
        <div className="hidden lg:flex lg:w-[48%] flex-col justify-between bg-foreground p-14 text-background relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_20%_0%,oklch(0.52_0.22_264/0.35),transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_100%_100%,oklch(0.72_0.14_165/0.15),transparent_45%)]" />
          <div className="relative">
            <Logo inverted size="xl" />
          </div>
          <div className="relative space-y-5 max-w-md">
            <h2 className="text-[2rem] font-semibold tracking-[-0.03em] leading-[1.15] font-brand">
              Software premium para barbearias que crescem.
            </h2>
            <p className="text-background/60 text-[15px] leading-relaxed">
              Agenda inteligente, equipe conectada e agendamentos online — sem complexidade.
            </p>
          </div>
          <p className="relative text-xs text-background/40 tracking-wide">BarberLink</p>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center p-6 md:p-12 app-canvas">
          <div className="absolute right-4 top-4 flex items-center gap-1">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/" className="text-muted-foreground">
                <ArrowLeft className="h-4 w-4 mr-1.5" />
                Voltar
              </Link>
            </Button>
            <ThemeToggle />
          </div>

          <div className="w-full max-w-[380px] animate-in">
            <div className="mb-10 lg:hidden">
              <Logo size="xl" />
            </div>
            <div className="mb-8 space-y-2">
              <h1 className="text-2xl font-semibold tracking-tight">Entrar</h1>
              <p className="text-sm text-muted-foreground">Use suas credenciais de acesso</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="voce@barbearia.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
              </div>
              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Continuar'}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </>
  )
}
