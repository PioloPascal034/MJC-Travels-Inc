'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Slider } from '@/components/ui/slider'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import type { PropertyType } from '@/lib/types'
import { Star } from 'lucide-react'

const PROPERTY_TYPES: { value: PropertyType; label: string }[] = [
  { value: 'hotel', label: 'Hotels' },
  { value: 'resort', label: 'Resorts' },
  { value: 'villa', label: 'Villas' },
  { value: 'apartment', label: 'Apartments' },
  { value: 'hostel', label: 'Hostels' },
  { value: 'guesthouse', label: 'Guesthouses' },
]

const FACILITIES = [
  { value: 'wifi', label: 'Free WiFi' },
  { value: 'pool', label: 'Swimming Pool' },
  { value: 'spa', label: 'Spa' },
  { value: 'gym', label: 'Fitness Center' },
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'parking', label: 'Parking' },
  { value: 'beach_access', label: 'Beach Access' },
  { value: 'airport_shuttle', label: 'Airport Shuttle' },
]

export function PropertyFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [priceRange, setPriceRange] = useState<[number, number]>([
    parseInt(searchParams.get('minPrice') || '0'),
    parseInt(searchParams.get('maxPrice') || '100000'),
  ])
  const [selectedTypes, setSelectedTypes] = useState<string[]>(
    searchParams.get('type')?.split(',').filter(Boolean) || []
  )
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>(
    searchParams.get('facilities')?.split(',').filter(Boolean) || []
  )
  const [selectedRating, setSelectedRating] = useState<number>(
    parseFloat(searchParams.get('rating') || '0')
  )

  const updateFilters = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString())

    // Price
    if (priceRange[0] > 0) {
      params.set('minPrice', priceRange[0].toString())
    } else {
      params.delete('minPrice')
    }
    if (priceRange[1] < 100000) {
      params.set('maxPrice', priceRange[1].toString())
    } else {
      params.delete('maxPrice')
    }

    // Property types
    if (selectedTypes.length > 0) {
      params.set('type', selectedTypes.join(','))
    } else {
      params.delete('type')
    }

    // Facilities
    if (selectedFacilities.length > 0) {
      params.set('facilities', selectedFacilities.join(','))
    } else {
      params.delete('facilities')
    }

    // Rating
    if (selectedRating > 0) {
      params.set('rating', selectedRating.toString())
    } else {
      params.delete('rating')
    }

    router.push(`/properties?${params.toString()}`)
  }, [priceRange, selectedTypes, selectedFacilities, selectedRating, searchParams, router])

  const clearFilters = () => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('minPrice')
    params.delete('maxPrice')
    params.delete('type')
    params.delete('facilities')
    params.delete('rating')
    
    setPriceRange([0, 100000])
    setSelectedTypes([])
    setSelectedFacilities([])
    setSelectedRating(0)
    
    router.push(`/properties?${params.toString()}`)
  }

  const toggleType = (type: string) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    )
  }

  const toggleFacility = (facility: string) => {
    setSelectedFacilities((prev) =>
      prev.includes(facility) ? prev.filter((f) => f !== facility) : [...prev, facility]
    )
  }

  return (
    <Card className="sticky top-24">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Filters</CardTitle>
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear All
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <Accordion type="multiple" defaultValue={['price', 'type', 'facilities', 'rating']}>
          {/* Price Range */}
          <AccordionItem value="price">
            <AccordionTrigger className="text-sm font-medium">
              Price Range
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4 pt-2">
                <Slider
                  value={priceRange}
                  onValueChange={(value) => setPriceRange(value as [number, number])}
                  min={0}
                  max={100000}
                  step={1000}
                />
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    value={priceRange[0]}
                    onChange={(e) => setPriceRange([parseInt(e.target.value) || 0, priceRange[1]])}
                    className="h-8 text-sm"
                    placeholder="Min"
                  />
                  <span className="text-muted-foreground">-</span>
                  <Input
                    type="number"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value) || 100000])}
                    className="h-8 text-sm"
                    placeholder="Max"
                  />
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Property Type */}
          <AccordionItem value="type">
            <AccordionTrigger className="text-sm font-medium">
              Property Type
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2 pt-2">
                {PROPERTY_TYPES.map((type) => (
                  <div key={type.value} className="flex items-center space-x-2">
                    <Checkbox
                      id={type.value}
                      checked={selectedTypes.includes(type.value)}
                      onCheckedChange={() => toggleType(type.value)}
                    />
                    <Label htmlFor={type.value} className="text-sm font-normal cursor-pointer">
                      {type.label}
                    </Label>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Facilities */}
          <AccordionItem value="facilities">
            <AccordionTrigger className="text-sm font-medium">
              Facilities
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2 pt-2">
                {FACILITIES.map((facility) => (
                  <div key={facility.value} className="flex items-center space-x-2">
                    <Checkbox
                      id={facility.value}
                      checked={selectedFacilities.includes(facility.value)}
                      onCheckedChange={() => toggleFacility(facility.value)}
                    />
                    <Label htmlFor={facility.value} className="text-sm font-normal cursor-pointer">
                      {facility.label}
                    </Label>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Rating */}
          <AccordionItem value="rating">
            <AccordionTrigger className="text-sm font-medium">
              Guest Rating
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2 pt-2">
                {[4.5, 4.0, 3.5, 3.0].map((rating) => (
                  <button
                    key={rating}
                    onClick={() => setSelectedRating(selectedRating === rating ? 0 : rating)}
                    className={`flex items-center gap-2 w-full p-2 rounded-lg transition-colors ${
                      selectedRating === rating 
                        ? 'bg-primary/10 text-primary' 
                        : 'hover:bg-muted'
                    }`}
                  >
                    <Star className={`w-4 h-4 ${selectedRating === rating ? 'fill-primary' : ''}`} />
                    <span className="text-sm">{rating}+ stars</span>
                  </button>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <Button onClick={updateFilters} className="w-full">
          Apply Filters
        </Button>
      </CardContent>
    </Card>
  )
}
