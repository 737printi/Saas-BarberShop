import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate, useParams } from 'react-router-dom'
import { PageLoader } from '@/components/brand/PageLoader'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { AdminRoute } from '@/components/AdminRoute'
import { AdminOnlyGuard } from '@/components/AdminOnlyGuard'

const PublicHome = lazy(() => import('@/pages/PublicHome').then((m) => ({ default: m.PublicHome })))
const BookingWizard = lazy(() => import('@/features/booking/BookingWizard').then((m) => ({ default: m.BookingWizard })))
const AppointmentManage = lazy(() => import('@/pages/AppointmentManage').then((m) => ({ default: m.AppointmentManage })))
const SignupPage = lazy(() => import('@/pages/SignupPage').then((m) => ({ default: m.SignupPage })))
const LoginPage = lazy(() => import('@/features/admin/LoginPage').then((m) => ({ default: m.LoginPage })))
const DashboardPage = lazy(() => import('@/features/admin/DashboardPage').then((m) => ({ default: m.DashboardPage })))
const CalendarPage = lazy(() => import('@/features/admin/CalendarPage').then((m) => ({ default: m.CalendarPage })))
const BarbersPage = lazy(() => import('@/features/admin/BarbersPage').then((m) => ({ default: m.BarbersPage })))
const ServicesPage = lazy(() => import('@/features/admin/ServicesPage').then((m) => ({ default: m.ServicesPage })))
const CustomersPage = lazy(() => import('@/features/admin/CustomersPage').then((m) => ({ default: m.CustomersPage })))
const AppointmentsPage = lazy(() => import('@/features/admin/AppointmentsPage').then((m) => ({ default: m.AppointmentsPage })))
const SettingsPage = lazy(() => import('@/features/admin/SettingsPage').then((m) => ({ default: m.SettingsPage })))
const BarberProfilePage = lazy(() => import('@/features/admin/BarberProfilePage').then((m) => ({ default: m.BarberProfilePage })))

function Lazy({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>
}

function LegacyAppointmentRedirect() {
  const { code } = useParams()
  return <Navigate to={`/barbearia-premium/agendamento/${code ?? ''}`} replace />
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <Lazy><PublicHome /></Lazy> },
      { path: 'cadastro', element: <Lazy><SignupPage /></Lazy> },
      { path: ':slug/agendar', element: <Lazy><BookingWizard /></Lazy> },
      { path: ':slug/agendamento/:code', element: <Lazy><AppointmentManage /></Lazy> },

      // compat: legacy routes -> default legacy slug
      { path: 'agendar', element: <Navigate to="/barbearia-premium/agendar" replace /> },
      { path: 'agendamento/:code', element: <LegacyAppointmentRedirect /> },
    ],
  },
  { path: '/admin/login', element: <Lazy><LoginPage /></Lazy> },
  {
    path: '/admin',
    element: <AdminRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <Lazy><DashboardPage /></Lazy> },
          { path: 'calendario', element: <Lazy><CalendarPage /></Lazy> },
          { path: 'agendamentos', element: <Lazy><AppointmentsPage /></Lazy> },
          { path: 'barbeiros', element: <Lazy><AdminOnlyGuard><BarbersPage /></AdminOnlyGuard></Lazy> },
          { path: 'servicos', element: <Lazy><AdminOnlyGuard><ServicesPage /></AdminOnlyGuard></Lazy> },
          { path: 'clientes', element: <Lazy><AdminOnlyGuard><CustomersPage /></AdminOnlyGuard></Lazy> },
          { path: 'configuracoes', element: <Lazy><AdminOnlyGuard><SettingsPage /></AdminOnlyGuard></Lazy> },
          { path: 'meu-perfil', element: <Lazy><BarberProfilePage /></Lazy> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])
