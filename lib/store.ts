import { create } from 'zustand'
import type { Profile, SearchFilters } from './types'

interface AuthState {
  user: { id: string; email: string } | null
  profile: Profile | null
  isLoading: boolean
  setUser: (user: { id: string; email: string } | null) => void
  setProfile: (profile: Profile | null) => void
  setIsLoading: (isLoading: boolean) => void
  reset: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  profile: null,
  isLoading: true,
  setUser: (user) => set({ user }),
  setProfile: (profile) => set({ profile }),
  setIsLoading: (isLoading) => set({ isLoading }),
  reset: () => set({ user: null, profile: null, isLoading: false }),
}))

interface SearchState {
  filters: SearchFilters
  setFilters: (filters: Partial<SearchFilters>) => void
  resetFilters: () => void
}

const defaultFilters: SearchFilters = {
  destination: '',
  checkIn: '',
  checkOut: '',
  adults: 2,
  children: 0,
}

export const useSearchStore = create<SearchState>((set) => ({
  filters: defaultFilters,
  setFilters: (filters) => set((state) => ({ 
    filters: { ...state.filters, ...filters } 
  })),
  resetFilters: () => set({ filters: defaultFilters }),
}))

interface BookingState {
  selectedRoom: { propertyId: string; roomId: string; price: number } | null
  checkIn: string
  checkOut: string
  adults: number
  children: number
  travelMode: 'car' | 'motorcycle' | 'public_transport' | 'walking' | 'none'
  paymentMethod: 'online' | 'pay_later' | 'f2f' | 'gcash' | 'maya' | 'paypal' | 'bank_transfer'
  specialRequests: string
  setSelectedRoom: (room: { propertyId: string; roomId: string; price: number } | null) => void
  setBookingDetails: (details: Partial<BookingState>) => void
  reset: () => void
}

export const useBookingStore = create<BookingState>((set) => ({
  selectedRoom: null,
  checkIn: '',
  checkOut: '',
  adults: 2,
  children: 0,
  travelMode: 'none',
  paymentMethod: 'online',
  specialRequests: '',
  setSelectedRoom: (room) => set({ selectedRoom: room }),
  setBookingDetails: (details) => set((state) => ({ ...state, ...details })),
  reset: () => set({
    selectedRoom: null,
    checkIn: '',
    checkOut: '',
    adults: 2,
    children: 0,
    travelMode: 'none',
    paymentMethod: 'online',
    specialRequests: '',
  }),
}))
