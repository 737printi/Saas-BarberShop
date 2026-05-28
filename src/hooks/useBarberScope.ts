import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase/client'
import { useAuth } from '@/hooks/useAuth'

export function useBarberScope() {
  const { profile, loading: authLoading, isAdmin, isBarber } = useAuth()

  const { data: resolvedBarberId, isLoading: resolvingBarber } = useQuery({
    queryKey: ['my-barber-id', profile?.id, profile?.barber_id],
    enabled: isBarber && !!profile?.id,
    queryFn: async () => {
      if (profile?.barber_id) return profile.barber_id

      const { data, error } = await supabase
        .from('barbers')
        .select('id')
        .eq('user_id', profile!.id)
        .maybeSingle()

      if (error) throw error
      return data?.id ?? null
    },
  })

  const barberId = profile?.barber_id ?? resolvedBarberId ?? null
  const isLoading = authLoading || (isBarber && resolvingBarber)

  return { isAdmin, isBarber, barberId, isLoading }
}
