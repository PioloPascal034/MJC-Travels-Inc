export type UserRole = 'user' | 'host' | 'admin' | 'helpdesk'

export type PropertyType = 'hotel' | 'apartment' | 'resort' | 'villa' | 'hostel' | 'guesthouse'

export type RoomType = 'standard' | 'deluxe' | 'suite' | 'penthouse' | 'dormitory'

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed'

export type PaymentStatus = 'pending' | 'paid' | 'refunded' | 'failed'

export type CabinClass = 'economy' | 'premium_economy' | 'business' | 'first'

export interface Profile {
  id: string
  first_name: string | null
  last_name: string | null
  phone: string | null
  location: string | null
  avatar_url: string | null
  role: UserRole
  created_at: string
}

export interface Company {
  id: string
  owner_id: string | null
  name: string
  description: string | null
  logo_url: string | null
  website: string | null
  phone: string | null
  email: string | null
  address: string | null
  city: string | null
  country: string | null
  created_at: string
  updated_at: string
}

export interface Property {
  id: string
  host_id: string | null
  company_id: string | null
  name: string
  description: string | null
  type: PropertyType
  address: string | null
  city: string
  country: string
  latitude: number | null
  longitude: number | null
  star_rating: number | null
  amenities: string[]
  images: string[]
  thumbnail: string | null
  price_per_night: number | null
  currency: string
  is_featured: boolean
  is_active: boolean
  created_at: string
  updated_at: string
  rooms?: Room[]
  min_price?: number
  reviews?: Review[]
  avg_rating?: number
  review_count?: number
}

export interface Room {
  id: string
  property_id: string
  name: string
  description: string | null
  room_type: RoomType
  max_guests: number
  beds: number
  bathrooms: number
  size_sqm: number | null
  amenities: string[]
  images: string[]
  price_per_night: number
  currency: string
  quantity: number
  is_available: boolean
  created_at: string
  updated_at: string
}

export interface Booking {
  id: string
  user_id: string
  property_id: string
  room_id: string | null
  check_in: string
  check_out: string
  guests: number
  rooms_count: number
  total_price: number
  currency: string
  status: BookingStatus
  payment_status: PaymentStatus
  special_requests: string | null
  guest_name: string | null
  guest_email: string | null
  guest_phone: string | null
  created_at: string
  updated_at: string
  property?: Property
  room?: Room
}

export interface Review {
  id: string
  user_id: string
  property_id: string
  booking_id: string | null
  rating: number
  title: string | null
  comment: string | null
  cleanliness_rating: number | null
  location_rating: number | null
  service_rating: number | null
  value_rating: number | null
  is_verified: boolean
  created_at: string
  updated_at: string
  profile?: Profile
}

export interface Flight {
  id: string
  airline: string
  airline_logo: string | null
  flight_number: string
  departure_city: string
  departure_airport: string
  departure_code: string
  arrival_city: string
  arrival_airport: string
  arrival_code: string
  departure_time: string
  arrival_time: string
  duration_minutes: number | null
  stops: number
  aircraft: string | null
  cabin_class: CabinClass
  price: number
  currency: string
  seats_available: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface FlightBooking {
  id: string
  user_id: string
  flight_id: string
  passengers: number
  cabin_class: string
  total_price: number
  currency: string
  status: BookingStatus
  payment_status: PaymentStatus
  passenger_names: string[] | null
  contact_email: string | null
  contact_phone: string | null
  created_at: string
  updated_at: string
  flight?: Flight
}

export interface SearchFilters {
  destination?: string
  checkIn?: string
  checkOut?: string
  adults?: number
  children?: number
  propertyType?: PropertyType
  minPrice?: number
  maxPrice?: number
  rating?: number
  amenities?: string[]
}

export const AMENITIES_MAP: Record<string, { label: string; icon: string }> = {
  'WiFi': { label: 'Free WiFi', icon: 'Wifi' },
  'Pool': { label: 'Swimming Pool', icon: 'Waves' },
  'Spa': { label: 'Spa', icon: 'Sparkles' },
  'Gym': { label: 'Fitness Center', icon: 'Dumbbell' },
  'Restaurant': { label: 'Restaurant', icon: 'UtensilsCrossed' },
  'Bar': { label: 'Bar', icon: 'Wine' },
  'Room Service': { label: 'Room Service', icon: 'ConciergeBell' },
  'Concierge': { label: 'Concierge', icon: 'UserCheck' },
  'Parking': { label: 'Parking', icon: 'Car' },
  'Valet Parking': { label: 'Valet Parking', icon: 'Car' },
  'Beach Access': { label: 'Beach Access', icon: 'Umbrella' },
  'Water Sports': { label: 'Water Sports', icon: 'Sailboat' },
  'Kids Club': { label: 'Kids Club', icon: 'Baby' },
  'Mountain View': { label: 'Mountain View', icon: 'Mountain' },
  'Ocean View': { label: 'Ocean View', icon: 'Waves' },
  'City View': { label: 'City View', icon: 'Building' },
  'Fireplace': { label: 'Fireplace', icon: 'Flame' },
  'Kitchen': { label: 'Kitchen', icon: 'ChefHat' },
  'Washer/Dryer': { label: 'Washer/Dryer', icon: 'Droplets' },
  'Air Conditioning': { label: 'Air Conditioning', icon: 'AirVent' },
  'Rooftop Bar': { label: 'Rooftop Bar', icon: 'Wine' },
  'Hiking Trails': { label: 'Hiking Trails', icon: 'Mountain' },
  'Breakfast': { label: 'Breakfast Included', icon: 'Coffee' },
  'Private Pool': { label: 'Private Pool', icon: 'Waves' },
  'Chef Service': { label: 'Chef Service', icon: 'ChefHat' },
  'Butler': { label: 'Butler Service', icon: 'UserCheck' },
}
