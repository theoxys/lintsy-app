import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type {Settings} from '@/lib/tauri';
import {  getSettings, saveSettings } from '@/lib/tauri'

export function useSettings() {
  return useQuery({
    queryKey: ['settings'],
    queryFn: getSettings,
  })
}

export function useSaveSettings() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (settings: Settings) => saveSettings(settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] })
    },
  })
}
