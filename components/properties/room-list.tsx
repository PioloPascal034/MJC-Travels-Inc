'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useBookingStore } from '@/lib/store'
import type { Room } from '@/lib/types'
import { Users, Bed, Check } from 'lucide-react'

interface RoomListProps {
  rooms: Room[]
  propertyId: string
  checkIn?: string
  checkOut?: string
}

export function RoomList({ rooms, propertyId, checkIn, checkOut }: RoomListProps) {
  const router = useRouter()
  const { setSelectedRoom, setBookingDetails } = useBookingStore()
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({})

  const handleSelectRoom = (room: Room) => {
    setSelectedRoom({
      propertyId,
      roomId: room.id,
      price: room.price_per_night,
    })
    
    if (checkIn && checkOut) {
      setBookingDetails({
        checkIn,
        checkOut,
      })
    }

    router.push(`/booking/${propertyId}?room=${room.id}`)
  }

  if (rooms.length === 0) {
    return (
      <div className="text-center py-8 bg-muted/50 rounded-xl">
        <p className="text-muted-foreground">No rooms available for this property.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {rooms.map((room) => (
        <Card key={room.id} className="overflow-hidden">
          <div className="flex flex-col md:flex-row">
            {/* Room Image */}
            <div className="relative w-full md:w-64 h-48 md:h-auto shrink-0">
              <Image
                src={imageErrors[room.id] ? '/placeholder-room.jpg' : (room.images?.[0] || 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400')}
                alt={room.name}
                fill
                className="object-cover"
                onError={() => setImageErrors((prev) => ({ ...prev, [room.id]: true }))}
              />
            </div>

            <CardContent className="flex-1 p-6">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                {/* Room Info */}
                <div className="flex-1 space-y-3">
                  <h3 className="font-semibold text-xl">{room.name}</h3>
                  
                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      <span>
                        Up to {room.max_guests} guest{room.max_guests !== 1 ? 's' : ''}
                      </span>
                    </div>
                    {room.beds && (
                      <div className="flex items-center gap-1">
                        <Bed className="w-4 h-4" />
                        <span>{room.beds} Bed{room.beds !== 1 ? 's' : ''}</span>
                      </div>
                    )}
                    <Badge variant="outline" className="capitalize">{room.room_type}</Badge>
                  </div>

                  {room.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {room.description}
                    </p>
                  )}

                  {/* Amenities */}
                  {room.amenities && room.amenities.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {room.amenities.slice(0, 5).map((amenity) => (
                        <Badge key={amenity} variant="secondary" className="text-xs capitalize">
                          <Check className="w-3 h-3 mr-1" />
                          {amenity.replace(/_/g, ' ')}
                        </Badge>
                      ))}
                      {room.amenities.length > 5 && (
                        <Badge variant="secondary" className="text-xs">
                          +{room.amenities.length - 5} more
                        </Badge>
                      )}
                    </div>
                  )}

                  {/* Availability */}
                  <div className="text-sm">
                    <span className={room.quantity > 3 ? 'text-green-600' : room.is_available ? 'text-orange-500' : 'text-red-500'}>
                      {room.is_available 
                        ? `${room.quantity} room${room.quantity !== 1 ? 's' : ''} available`
                        : 'Not available'
                      }
                    </span>
                  </div>
                </div>

                {/* Price and Book */}
                <div className="flex flex-col items-end gap-3 shrink-0">
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary">
                      ${room.price_per_night.toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground">per night</div>
                  </div>
                  <Button 
                    onClick={() => handleSelectRoom(room)}
                    disabled={!room.is_available}
                    size="lg"
                  >
                    {!room.is_available ? 'Not Available' : 'Select Room'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </div>
        </Card>
      ))}
    </div>
  )
}
