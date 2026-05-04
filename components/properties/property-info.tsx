import { Badge } from '@/components/ui/badge'
import type { Property } from '@/lib/types'
import { FACILITIES_MAP } from '@/lib/types'
import { 
  Star, 
  MapPin, 
  Clock, 
  Car,
  Wifi,
  Waves,
  Sparkles,
  Dumbbell,
  UtensilsCrossed,
  Wine,
  Umbrella,
  Plane,
  Users,
  Baby,
  Lock,
  AirVent,
  Flame,
  Flower,
  Mountain,
  Tent,
  Briefcase,
  Fish,
  Map,
  type LucideIcon
} from 'lucide-react'

const ICON_MAP: Record<string, LucideIcon> = {
  Wifi,
  Waves,
  Sparkles,
  Dumbbell,
  UtensilsCrossed,
  Wine,
  Umbrella,
  Plane,
  Users,
  Baby,
  Lock,
  AirVent,
  Flame,
  Flower,
  Mountain,
  Tent,
  Briefcase,
  Fish,
  Map,
  Car,
}

interface PropertyInfoProps {
  property: Property
}

export function PropertyInfo({ property }: PropertyInfoProps) {
  const getFacilityIcon = (facility: string) => {
    const facilityInfo = FACILITIES_MAP[facility]
    if (!facilityInfo) return null
    const IconComponent = ICON_MAP[facilityInfo.icon]
    return IconComponent ? <IconComponent className="w-5 h-5" /> : null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-start justify-between gap-4 mb-2">
          <h1 className="text-3xl font-bold text-balance">{property.name}</h1>
          {property.rating > 0 && (
            <div className="flex items-center gap-1 bg-primary/10 px-3 py-1.5 rounded-lg shrink-0">
              <Star className="w-5 h-5 fill-primary text-primary" />
              <span className="font-semibold text-primary">{property.rating.toFixed(1)}</span>
            </div>
          )}
        </div>
        
        <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
          <Badge variant="secondary" className="capitalize">
            {property.type}
          </Badge>
          <div className="flex items-center gap-1">
            <MapPin className="w-4 h-4" />
            <span>{property.city || property.location}, {property.country}</span>
          </div>
          {property.review_count > 0 && (
            <span className="text-sm">
              {property.review_count} review{property.review_count !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>

      {/* Description */}
      <div>
        <h2 className="font-semibold text-lg mb-2">About this property</h2>
        <p className="text-muted-foreground leading-relaxed">
          {property.description || 'No description available.'}
        </p>
      </div>

      {/* Check-in/out Times */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/50">
          <Clock className="w-5 h-5 text-primary" />
          <div>
            <div className="text-sm text-muted-foreground">Check-in</div>
            <div className="font-medium">{property.check_in_time || '14:00'}</div>
          </div>
        </div>
        <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/50">
          <Clock className="w-5 h-5 text-primary" />
          <div>
            <div className="text-sm text-muted-foreground">Check-out</div>
            <div className="font-medium">{property.check_out_time || '12:00'}</div>
          </div>
        </div>
      </div>

      {/* Parking */}
      {property.parking_available && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/50">
          <Car className="w-5 h-5 text-primary" />
          <div>
            <div className="font-medium">Parking Available</div>
            <div className="text-sm text-muted-foreground">
              {property.parking_fee > 0 
                ? `₱${property.parking_fee.toLocaleString()} per night`
                : 'Free parking'
              }
            </div>
          </div>
        </div>
      )}

      {/* Facilities */}
      {property.facilities && property.facilities.length > 0 && (
        <div>
          <h2 className="font-semibold text-lg mb-4">Facilities & Amenities</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {property.facilities.map((facility) => {
              const facilityInfo = FACILITIES_MAP[facility]
              return (
                <div key={facility} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                    {getFacilityIcon(facility) || <Sparkles className="w-5 h-5" />}
                  </div>
                  <span className="text-sm">
                    {facilityInfo?.label || facility.replace(/_/g, ' ')}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
