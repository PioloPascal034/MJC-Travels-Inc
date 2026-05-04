export type UserRole = 'user' | 'host' | 'admin' | 'helpdesk'

export type PropertyType = 'hotel' | 'apartment' | 'resort' | 'villa' | 'hostel' | 'guesthouse'

export type PropertyStatus = 'pending' | 'approved' | 'rejected' | 'suspended'

export type CompanyStatus = 'pending' | 'approved' | 'rejected' | 'suspended'

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'expired'

export type PaymentMethod = 'online' | 'pay_later' | 'f2f' | 'gcash' | 'maya' | 'paypal' | 'bank_transfer'

export type PaymentStatus = 'pending' | 'processing' | 'paid' | 'failed' | 'refunded'

export type TravelMode = 'car' | 'motorcycle' | 'public_transport' | 'walking' | 'none'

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
  owner_id: string
  name: string
  business_type: string | null
  registration_number: string | null
  email: string | null
  phone: string | null
  address: string | null
  status: CompanyStatus
  created_at: string
}

export interface Property {
  id: string
  owner_id: string | null
  company_id: string | null
  name: string
  description: string | null
  type: PropertyType
  location: string | null
  address: string | null
  city: string | null
  country: string
  lat: number | null
  lng: number | null
  rating: number
  review_count: number
  images: string[]
  facilities: string[]
  house_rules: string[]
  check_in_time: string
  check_out_time: string
  cancellation_policy: string
  parking_available: boolean
  parking_fee: number
  status: PropertyStatus
  created_at: string
  rooms?: Room[]
  min_price?: number
}

export interface Room {
  id: string
  property_id: string
  name: string
  description: string | null
  bed_type: string | null
  capacity_adults: number
  capacity_children: number
  price_per_night: number
  images: string[]
  amenities: string[]
  available_count: number
  created_at: string
}

export interface Booking {
  id: string
  user_id: string
  property_id: string
  room_id: string
  check_in: string
  check_out: string
  adults: number
  children: number
  travel_mode: TravelMode
  payment_method: PaymentMethod
  payment_status: PaymentStatus
  booking_status: BookingStatus
  total_price: number
  booking_code: string | null
  expires_at: string | null
  special_requests: string | null
  created_at: string
  property?: Property
  room?: Room
}

export interface Review {
  id: string
  booking_id: string
  user_id: string
  property_id: string
  rating: number
  comment: string | null
  created_at: string
  profile?: Profile
}

export interface Flight {
  id: string
  airline: string
  flight_number: string
  origin: string
  destination: string
  departure_time: string
  arrival_time: string
  price: number
  available_seats: number
  created_at: string
}

export interface FlightBooking {
  id: string
  user_id: string
  flight_id: string
  passengers: PassengerInfo[]
  payment_status: PaymentStatus
  total_price: number
  booking_code: string | null
  created_at: string
  flight?: Flight
}

export interface PassengerInfo {
  first_name: string
  last_name: string
  type: 'adult' | 'child' | 'infant'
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
  facilities?: string[]
}

export const FACILITIES_MAP: Record<string, { label: string; icon: string }> = {
  wifi: { label: 'Free WiFi', icon: 'Wifi' },
  pool: { label: 'Swimming Pool', icon: 'Waves' },
  spa: { label: 'Spa', icon: 'Sparkles' },
  gym: { label: 'Fitness Center', icon: 'Dumbbell' },
  restaurant: { label: 'Restaurant', icon: 'UtensilsCrossed' },
  bar: { label: 'Bar', icon: 'Wine' },
  room_service: { label: 'Room Service', icon: 'ConciergeBell' },
  concierge: { label: 'Concierge', icon: 'UserCheck' },
  parking: { label: 'Parking', icon: 'Car' },
  airport_shuttle: { label: 'Airport Shuttle', icon: 'Plane' },
  beach_access: { label: 'Beach Access', icon: 'Umbrella' },
  water_sports: { label: 'Water Sports', icon: 'Sailboat' },
  kids_club: { label: 'Kids Club', icon: 'Baby' },
  diving: { label: 'Diving', icon: 'Anchor' },
  private_island: { label: 'Private Island', icon: 'TreePalm' },
  lounge: { label: 'Lounge', icon: 'Sofa' },
  shared_kitchen: { label: 'Shared Kitchen', icon: 'ChefHat' },
  lockers: { label: 'Lockers', icon: 'Lock' },
  air_conditioning: { label: 'Air Conditioning', icon: 'AirVent' },
  fireplace: { label: 'Fireplace', icon: 'Flame' },
  garden: { label: 'Garden', icon: 'Flower' },
  mountain_view: { label: 'Mountain View', icon: 'Mountain' },
  surf_equipment: { label: 'Surf Equipment', icon: 'Waves' },
  outdoor_shower: { label: 'Outdoor Shower', icon: 'Droplets' },
  hammocks: { label: 'Hammocks', icon: 'Tent' },
  bbq_area: { label: 'BBQ Area', icon: 'Flame' },
  business_center: { label: 'Business Center', icon: 'Briefcase' },
  conference_room: { label: 'Conference Room', icon: 'Users' },
  kayaks: { label: 'Kayaks', icon: 'Sailboat' },
  snorkeling: { label: 'Snorkeling', icon: 'Fish' },
  island_tours: { label: 'Island Tours', icon: 'Map' },
}
