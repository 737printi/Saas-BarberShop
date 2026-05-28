import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase/client'
import type { BarbershopSettings } from '@/types/database'
import { useAuth } from '@/hooks/useAuth'

export function useSettings() {
  const { profile } = useAuth()
  return useQuery({
    queryKey: ['settings', profile?.barbershop_id],
    enabled: !!profile?.barbershop_id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('barbershop_settings')
        .select('*')
        .eq('barbershop_id', profile!.barbershop_id!)
        .single()
      if (error) throw error
      return data as BarbershopSettings
    },
  })
}
