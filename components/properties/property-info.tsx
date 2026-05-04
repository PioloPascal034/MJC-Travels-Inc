import { Badge } from '@/components/ui/badge'
import type { Property } from '@/lib/types'
import { AMENITIES_MAP } from '@/lib/types'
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
  const getAmenityIcon = (amenity: string) => {
    const amenityInfo = AMENITIES_MAP[amenity]
    if (!amenityInfo) return null
    const IconComponent = ICON_MAP[amenityInfo.icon]
    return IconComponent ? <IconComponent className="w-5 h-5" /> : null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-start justify-between gap-4 mb-2">
          <h1 className="text-3xl font-bold text-balance">{property.name}</h1>
          {property.star_rating && property.star_rating > 0 && (
            <div className="flex items-center gap-1 bg-primary/10 px-3 py-1.5 rounded-lg shrink-0">
              <Star className="w-5 h-5 fill-primary text-primary" />
              <span className="font-semibold text-primary">{property.star_rating} Stars</span>
            </div>
          )}
        </div>
        
        <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
          <Badge variant="secondary" className="capitalize">
            {property.type}
          </Badge>
          <div className="flex items-center gap-1">
            <MapPin className="w-4 h-4" />
            <span>{property.city}, {property.country}</span>
          </div>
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
            <div className="font-medium">14:00</div>
          </div>
        </div>
        <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/50">
          <Clock className="w-5 h-5 text-primary" />
          <div>
            <div className="text-sm text-muted-foreground">Check-out</div>
            <div className="font-medium">12:00</div>
          </div>
        </div>
      </div>

      {/* Amenities */}
      {property.amenities && property.amenities.length > 0 && (
        <div>
          <h2 className="font-semibold text-lg mb-4">Amenities</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {property.amenities.map((amenity) => {
              const amenityInfo = AMENITIES_MAP[amenity]
              return (
                <div key={amenity} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                    {getAmenityIcon(amenity) || <Sparkles className="w-5 h-5" />}
                  </div>
                  <span className="text-sm">
                    {amenityInfo?.label || amenity}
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
