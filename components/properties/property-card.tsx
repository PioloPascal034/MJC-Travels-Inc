'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Property } from '@/lib/types'
import { Star, MapPin, Heart } from 'lucide-react'
import { useState } from 'react'

interface PropertyCardProps {
  property: Property
  showHeart?: boolean
}

export function PropertyCard({ property, showHeart = true }: PropertyCardProps) {
  const [isFavorite, setIsFavorite] = useState(false)
  const [imageError, setImageError] = useState(false)

  const mainImage = property.images?.[0] || '/placeholder-hotel.jpg'
  const minPrice = property.min_price || property.rooms?.[0]?.price_per_night

  return (
    <Link href={`/properties/${property.id}`}>
      <Card className="group overflow-hidden border-0 shadow-md hover:shadow-xl transition-all duration-300">
        {/* Image */}
        <div className="relative aspect-[4/3] overflow-hidden">
          <Image
            src={imageError ? '/placeholder-hotel.jpg' : mainImage}
            alt={property.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            onError={() => setImageError(true)}
          />
          
          {/* Overlay badges */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-2">
            <Badge className="bg-primary/90 text-primary-foreground capitalize">
              {property.type}
            </Badge>
          </div>

          {/* Favorite button */}
          {showHeart && (
            <button
              onClick={(e) => {
                e.preventDefault()
                setIsFavorite(!isFavorite)
              }}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center hover:bg-background transition-colors"
            >
              <Heart 
                className={`w-4 h-4 transition-colors ${
                  isFavorite ? 'fill-red-500 text-red-500' : 'text-foreground'
                }`} 
              />
            </button>
          )}

          {/* Gradient overlay */}
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/60 to-transparent" />
          
          {/* Price tag */}
          {minPrice && (
            <div className="absolute bottom-3 right-3 bg-background/90 backdrop-blur-sm px-3 py-1.5 rounded-lg">
              <span className="font-semibold text-foreground">
                ₱{minPrice.toLocaleString()}
              </span>
              <span className="text-sm text-muted-foreground">/night</span>
            </div>
          )}
        </div>

        <CardContent className="p-4">
          {/* Title and rating */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors">
              {property.name}
            </h3>
            {property.rating > 0 && (
              <div className="flex items-center gap-1 shrink-0">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="font-medium">{property.rating.toFixed(1)}</span>
                <span className="text-sm text-muted-foreground">
                  ({property.review_count})
                </span>
              </div>
            )}
          </div>

          {/* Location */}
          <div className="flex items-center gap-1 text-muted-foreground mb-3">
            <MapPin className="w-4 h-4 shrink-0" />
            <span className="text-sm line-clamp-1">
              {property.city || property.location}, {property.country}
            </span>
          </div>

          {/* Facilities preview */}
          {property.facilities && property.facilities.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {property.facilities.slice(0, 4).map((facility) => (
                <Badge key={facility} variant="secondary" className="text-xs capitalize">
                  {facility.replace(/_/g, ' ')}
                </Badge>
              ))}
              {property.facilities.length > 4 && (
                <Badge variant="secondary" className="text-xs">
                  +{property.facilities.length - 4}
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  )
}
