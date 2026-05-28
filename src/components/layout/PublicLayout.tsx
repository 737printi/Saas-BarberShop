import { Link, Outlet } from 'react-router-dom'
import { Logo } from '@/components/brand/Logo'
import { ThemeToggle } from '@/components/ThemeToggle'
import { Button } from '@/components/ui/button'

const NAV = [
  { label: 'Produto', href: '#beneficios' },
  { label: 'Prévia', href: '#sistema' },
  { label: 'Como funciona', href: '#como-funciona' },
  { label: 'Preços', href: '#precos' },
]

export function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-14 md:h-[60px] items-center justify-between gap-4 px-5 max-w-6xl">
          <Logo to="/" size="md" />
          <nav className="hidden lg:flex items-center gap-8">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[13px] text-muted-foreground transition-colors duration-200 hover:text-foreground"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <Button size="sm" variant="ghost" className="rounded-full px-4 hidden sm:inline-flex" asChild>
              <Link to="/admin/login">Entrar</Link>
            </Button>
            <Button size="sm" className="rounded-full px-4" asChild>
              <Link to="/cadastro">Criar conta</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-border/40 bg-muted/20">
        <div className="container mx-auto px-5 py-14 md:py-16 max-w-6xl">
          <div className="grid gap-10 md:grid-cols-[1.2fr_1fr]">
            <div className="space-y-4">
              <Logo size="lg" />
              <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
                BarberLink é um SaaS premium para gestão de barbearias: painel, calendário, equipe e agendamentos.
              </p>
              <div className="flex gap-2">
                <Button size="sm" className="rounded-full" asChild>
                  <Link to="/cadastro">Começar gratuitamente</Link>
                </Button>
                <Button size="sm" variant="outline" className="rounded-full" asChild>
                  <Link to="/admin/login">Entrar</Link>
                </Button>
              </div>
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground mb-4">
                Navegação
              </p>
              <ul className="space-y-2.5">
                {NAV.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
                <li>
                  <Link
                    to="/cadastro"
                    className="text-sm text-brand hover:opacity-80 transition-opacity"
                  >
                    Criar conta
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-border/40 flex flex-col sm:flex-row justify-between gap-4 text-xs text-muted-foreground">
            <span>© {new Date().getFullYear()} BarberLink</span>
            <div className="flex gap-4">
              <Link to="/admin/login" className="hover:text-foreground transition-colors">
                Área administrativa
              </Link>
              <a href="#precos" className="hover:text-foreground transition-colors">
                Preços
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
