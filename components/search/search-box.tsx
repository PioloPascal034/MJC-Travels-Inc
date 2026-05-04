'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { useSearchStore } from '@/lib/store'
import { format, addDays } from 'date-fns'
import { 
  Search, 
  MapPin, 
  Calendar as CalendarIcon, 
  Users, 
  Minus, 
  Plus 
} from 'lucide-react'

interface SearchBoxProps {
  variant?: 'hero' | 'compact'
}

export function SearchBox({ variant = 'hero' }: SearchBoxProps) {
  const router = useRouter()
  const { filters, setFilters } = useSearchStore()
  
  const [destination, setDestination] = useState(filters.destination || '')
  const [checkIn, setCheckIn] = useState<Date | undefined>(
    filters.checkIn ? new Date(filters.checkIn) : undefined
  )
  const [checkOut, setCheckOut] = useState<Date | undefined>(
    filters.checkOut ? new Date(filters.checkOut) : undefined
  )
  const [adults, setAdults] = useState(filters.adults || 2)
  const [children, setChildren] = useState(filters.children || 0)
  const [isGuestsOpen, setIsGuestsOpen] = useState(false)

  const handleSearch = () => {
    setFilters({
      destination,
      checkIn: checkIn?.toISOString(),
      checkOut: checkOut?.toISOString(),
      adults,
      children,
    })
    
    const params = new URLSearchParams()
    if (destination) params.set('destination', destination)
    if (checkIn) params.set('checkIn', format(checkIn, 'yyyy-MM-dd'))
    if (checkOut) params.set('checkOut', format(checkOut, 'yyyy-MM-dd'))
    params.set('adults', adults.toString())
    params.set('children', children.toString())
    
    router.push(`/properties?${params.toString()}`)
  }

  const isHero = variant === 'hero'

  return (
    <div className={`
      ${isHero ? 'glass-strong p-6 rounded-2xl shadow-lg' : 'bg-card p-4 rounded-xl border'}
    `}>
      <div className={`
        grid gap-4
        ${isHero ? 'md:grid-cols-4' : 'md:grid-cols-5'}
      `}>
        {/* Destination */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">Destination</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Where are you going?"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Check-in */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">Check-in</label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-start text-left font-normal"
              >
                <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
                {checkIn ? format(checkIn, 'MMM d, yyyy') : 'Add date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={checkIn}
                onSelect={(date) => {
                  setCheckIn(date)
                  if (date && (!checkOut || checkOut <= date)) {
                    setCheckOut(addDays(date, 1))
                  }
                }}
                disabled={(date) => date < new Date()}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Check-out */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">Check-out</label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-start text-left font-normal"
              >
                <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
                {checkOut ? format(checkOut, 'MMM d, yyyy') : 'Add date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={checkOut}
                onSelect={setCheckOut}
                disabled={(date) => date <= (checkIn || new Date())}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Guests */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">Guests</label>
          <Popover open={isGuestsOpen} onOpenChange={setIsGuestsOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-start text-left font-normal"
              >
                <Users className="mr-2 h-4 w-4 text-muted-foreground" />
                {adults + children} guest{adults + children !== 1 ? 's' : ''}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-72" align="start">
              <div className="space-y-4">
                {/* Adults */}
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">Adults</div>
                    <div className="text-sm text-muted-foreground">Ages 13 or above</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setAdults(Math.max(1, adults - 1))}
                      disabled={adults <= 1}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-6 text-center">{adults}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setAdults(Math.min(10, adults + 1))}
                      disabled={adults >= 10}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Children */}
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">Children</div>
                    <div className="text-sm text-muted-foreground">Ages 0-12</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setChildren(Math.max(0, children - 1))}
                      disabled={children <= 0}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-6 text-center">{children}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setChildren(Math.min(6, children + 1))}
                      disabled={children >= 6}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>

        {/* Search Button */}
        {!isHero && (
          <div className="flex items-end">
            <Button onClick={handleSearch} className="w-full">
              <Search className="w-4 h-4 mr-2" />
              Search
            </Button>
          </div>
        )}
      </div>

      {isHero && (
        <Button 
          onClick={handleSearch} 
          size="lg" 
          className="w-full mt-4 md:mt-6"
        >
          <Search className="w-4 h-4 mr-2" />
          Search Hotels
        </Button>
      )}
    </div>
  )
}
