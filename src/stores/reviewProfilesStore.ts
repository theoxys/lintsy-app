import { invoke } from '@tauri-apps/api/core'
import { create } from 'zustand'
import type {
  CreateReviewProfileInput,
  ProfileTemplate,
  ReviewProfile,
  UpdateReviewProfileInput,
} from '@/types/review-profile'

interface ReviewProfilesStore {
  profiles: ReviewProfile[] | null
  isLoading: boolean
  error: string | null
  templates: ProfileTemplate[] | null

  loadProfiles: () => Promise<void>
  createProfile: (input: CreateReviewProfileInput) => Promise<void>
  updateProfile: (id: number, input: UpdateReviewProfileInput) => Promise<void>
  deleteProfile: (id: number) => Promise<void>
  setDefault: (id: number) => Promise<void>
  loadTemplates: () => Promise<void>
}

export const useReviewProfilesStore = create<ReviewProfilesStore>((set, get) => ({
  profiles: null,
  isLoading: false,
  error: null,
  templates: null,

  loadProfiles: async () => {
    set({ isLoading: true, error: null })
    try {
      const profiles = await invoke<ReviewProfile[]>('get_review_profiles')
      set({ profiles, isLoading: false })
    } catch (error) {
      console.error('Error loading review profiles:', error)
      set({ error: String(error), isLoading: false })
    }
  },

  createProfile: async (input) => {
    set({ isLoading: true, error: null })
    try {
      await invoke('create_review_profile', {
        name: input.name,
        prompt: input.prompt,
        icon: input.icon,
        tags: input.tags || [],
        isDefault: input.isDefault || false,
      })
      await get().loadProfiles() // Reload all profiles to update state
    } catch (error) {
      console.error('Error creating review profile:', error)
      set({ error: String(error), isLoading: false })
      throw error // Re-throw to allow UI to handle
    }
  },

  updateProfile: async (id, input) => {
    set({ isLoading: true, error: null })
    try {
      await invoke('update_review_profile', {
        id,
        name: input.name,
        prompt: input.prompt,
        icon: input.icon,
        tags: input.tags,
        isDefault: input.isDefault,
      })
      await get().loadProfiles() // Reload all profiles to update state
    } catch (error) {
      console.error('Error updating review profile:', error)
      set({ error: String(error), isLoading: false })
      throw error // Re-throw to allow UI to handle
    }
  },

  deleteProfile: async (id) => {
    set({ isLoading: true, error: null })
    try {
      await invoke('delete_review_profile', { id })
      await get().loadProfiles() // Reload all profiles to update state
    } catch (error) {
      console.error('Error deleting review profile:', error)
      set({ error: String(error), isLoading: false })
      throw error // Re-throw to allow UI to handle
    }
  },

  setDefault: async (id) => {
    set({ isLoading: true, error: null })
    try {
      await invoke('set_default_review_profile', { id })
      await get().loadProfiles() // Reload all profiles to update state
    } catch (error) {
      console.error('Error setting default review profile:', error)
      set({ error: String(error), isLoading: false })
      throw error // Re-throw to allow UI to handle
    }
  },

  loadTemplates: async () => {
    try {
      const templates = await invoke<ProfileTemplate[]>('get_profile_templates')
      set({ templates })
    } catch (error) {
      console.error('Error loading profile templates:', error)
      set({ error: String(error) })
    }
  },
}))
