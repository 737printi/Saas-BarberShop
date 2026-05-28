import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Calendar,
  LayoutDashboard,
  LogOut,
  Menu,
  Scissors,
  Settings,
  Users,
  UserCircle,
  ClipboardList,
  User,
} from 'lucide-react'
import { Logo } from '@/components/brand/Logo'
import { ThemeToggle } from '@/components/ThemeToggle'
import { BookingLinkCard } from '@/components/BookingLinkCard'
import { GlobalSearch } from '@/components/GlobalSearch'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/hooks/useAuth'
import { useSettings } from '@/hooks/useSettings'
import { cn } from '@/lib/utils'

const adminNav = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/calendario', icon: Calendar, label: 'Agenda' },
  { to: '/admin/agendamentos', icon: ClipboardList, label: 'Agendamentos' },
  { to: '/admin/barbeiros', icon: UserCircle, label: 'Barbeiros' },
  { to: '/admin/servicos', icon: Scissors, label: 'Serviços' },
  { to: '/admin/clientes', icon: Users, label: 'Clientes' },
  { to: '/admin/configuracoes', icon: Settings, label: 'Configurações' },
]

const barberNav = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/calendario', icon: Calendar, label: 'Minha agenda' },
  { to: '/admin/agendamentos', icon: ClipboardList, label: 'Meus agendamentos' },
  { to: '/admin/meu-perfil', icon: User, label: 'Meu perfil' },
]

function SidebarNav({ items, onNavigate }: { items: typeof adminNav; onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-0.5 px-3">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] transition-all duration-200',
              isActive ? 'nav-active' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50',
            )
          }
        >
          <item.icon className={cn('h-[18px] w-[18px] shrink-0 opacity-70 group-hover:opacity-100')} />
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}

export function AdminLayout() {
  const { signOut, profile, isAdmin, isBarber } = useAuth()
  const { data: settings } = useSettings()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const navItems = isAdmin ? adminNav : barberNav

  const handleLogout = async () => {
    await signOut()
    navigate('/admin/login')
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar desktop — sem bordas pesadas */}
      <aside className="hidden w-[248px] shrink-0 flex-col bg-sidebar md:flex">
        <div className="px-6 pt-8 pb-6">
          <Logo to="/admin" size="lg" />
        </div>

        <div className="px-4 mb-6">
          <BookingLinkCard compact />
        </div>

        <div className="flex-1 overflow-y-auto px-1 pb-4">
          <p className="px-5 mb-2 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground/80">
            {settings?.name ?? 'Menu'}
          </p>
          <SidebarNav items={navItems} />
        </div>

        <div className="p-4 mx-3 mb-6 rounded-2xl bg-muted/30">
          <p className="truncate text-sm font-medium">{profile?.full_name}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{isAdmin ? 'Administrador' : 'Barbeiro'}</p>
        </div>
      </aside>

      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-40 flex h-[52px] items-center justify-between gap-3 px-4 md:px-8 bg-background/80 backdrop-blur-xl">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[min(100vw-2rem,300px)] border-0 bg-sidebar p-0 shadow-elevated">
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <div className="px-6 pt-8 pb-4">
                  <Logo size="lg" />
                </div>
                <div className="px-4 mb-4">
                  <BookingLinkCard compact />
                </div>
                <SidebarNav items={navItems} onNavigate={() => setMobileOpen(false)} />
                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-sidebar-border">
                  <Button variant="ghost" className="w-full justify-start text-muted-foreground" onClick={handleLogout}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Sair
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
            <div className="md:hidden">
              <Logo to="/admin" size="sm" />
            </div>
            {isAdmin && <GlobalSearch />}
            {isBarber && (
              <Badge variant="secondary" className="hidden sm:inline-flex">
                Barbeiro
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <Button variant="ghost" size="icon" onClick={handleLogout} aria-label="Sair" className="hidden md:inline-flex">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>

        <main className="flex-1 app-canvas">
          <div className="mx-auto max-w-6xl px-4 pb-12 pt-2 md:px-8 md:pt-4 space-y-10">
            <div className="animate-in">
              <BookingLinkCard />
            </div>
            <div className="animate-in-delay-1">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
