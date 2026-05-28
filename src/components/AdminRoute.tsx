import { Navigate, Outlet } from 'react-router-dom'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/hooks/useAuth'

export function AdminRoute() {
  const { user, loading, canAccessPanel } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8">
        <div className="w-full max-w-md space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    )
  }

  if (!user) return <Navigate to="/admin/login" replace />
  if (!canAccessPanel) return <Navigate to="/admin/login" replace />

  return <Outlet />
}
