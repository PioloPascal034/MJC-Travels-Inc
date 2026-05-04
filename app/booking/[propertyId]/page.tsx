'use client'

import { use, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore, useBookingStore } from '@/lib/store'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Separator } from '@/components/ui/separator'
import type { Property, Room, TravelMode, PaymentMethod } from '@/lib/types'
import { format, differenceInDays, addDays } from 'date-fns'
import { 
  Calendar as CalendarIcon, 
  Users, 
  Car, 
  Bike, 
  Bus, 
  Footprints,
  CreditCard,
  Clock,
  Building2,
  Wallet,
  ChevronLeft,
  Loader2,
  MapPin,
  Star
} from 'lucide-react'

const TRAVEL_MODES: { value: TravelMode; label: string; icon: React.ReactNode; description: string }[] = [
  { value: 'car', label: 'By Car', icon: <Car className="w-5 h-5" />, description: 'Parking info will be provided' },
  { value: 'motorcycle', label: 'Motorcycle', icon: <Bike className="w-5 h-5" />, description: 'Two-wheeler parking' },
  { value: 'public_transport', label: 'Public Transit', icon: <Bus className="w-5 h-5" />, description: 'Nearest stations info' },
  { value: 'walking', label: 'Walking', icon: <Footprints className="w-5 h-5" />, description: 'Walking directions' },
  { value: 'none', label: 'Not specified', icon: null, description: 'Decide later' },
]

const PAYMENT_METHODS: { value: PaymentMethod; label: string; icon: React.ReactNode; description: string }[] = [
  { value: 'online', label: 'Pay Now', icon: <CreditCard className="w-5 h-5" />, description: 'Instant confirmation' },
  { value: 'pay_later', label: 'Pay Later', icon: <Clock className="w-5 h-5" />, description: 'Pay within 48 hours' },
  { value: 'f2f', label: 'Pay at Hotel', icon: <Building2 className="w-5 h-5" />, description: 'Pay at check-in' },
  { value: 'gcash', label: 'GCash', icon: <Wallet className="w-5 h-5" />, description: 'Philippine e-wallet' },
  { value: 'maya', label: 'Maya', icon: <Wallet className="w-5 h-5" />, description: 'Philippine e-wallet' },
  { value: 'paypal', label: 'PayPal', icon: <Wallet className="w-5 h-5" />, description: 'International payment' },
]

interface BookingPageProps {
  params: Promise<{ propertyId: string }>
}

export default function BookingPage({ params }: BookingPageProps) {
  const { propertyId } = use(params)
  const router = useRouter()
  const searchParams = useSearchParams()
  const roomId = searchParams.get('room')
  
  const supabase = createClient()
  const { user, isLoading: authLoading } = useAuthStore()
  const { checkIn: storedCheckIn, checkOut: storedCheckOut, adults: storedAdults, children: storedChildren } = useBookingStore()

  const [property, setProperty] = useState<Property | null>(null)
  const [room, setRoom] = useState<Room | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Form state
  const [checkIn, setCheckIn] = useState<Date | undefined>(
    storedCheckIn ? new Date(storedCheckIn) : undefined
  )
  const [checkOut, setCheckOut] = useState<Date | undefined>(
    storedCheckOut ? new Date(storedCheckOut) : undefined
  )
  const [adults, setAdults] = useState(storedAdults || 2)
  const [children, setChildren] = useState(storedChildren || 0)
  const [travelMode, setTravelMode] = useState<TravelMode>('none')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('online')
  const [specialRequests, setSpecialRequests] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      if (!propertyId || !roomId) {
        setError('Missing property or room information')
        setLoading(false)
        return
      }

      const { data: propertyData, error: propertyError } = await supabase
        .from('properties')
        .select('*')
        .eq('id', propertyId)
        .single()

      if (propertyError || !propertyData) {
        setError('Property not found')
        setLoading(false)
        return
      }

      const { data: roomData, error: roomError } = await supabase
        .from('rooms')
        .select('*')
        .eq('id', roomId)
        .single()

      if (roomError || !roomData) {
        setError('Room not found')
        setLoading(false)
        return
      }

      setProperty(propertyData)
      setRoom(roomData)
      setLoading(false)
    }

    fetchData()
  }, [propertyId, roomId, supabase])

  // Calculate pricing
  const nights = checkIn && checkOut ? differenceInDays(checkOut, checkIn) : 0
  const roomTotal = room ? room.price_per_night * nights : 0
  const serviceFee = Math.round(roomTotal * 0.05)
  const totalPrice = roomTotal + serviceFee

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) {
      router.push(`/auth/login?redirect=/booking/${propertyId}?room=${roomId}`)
      return
    }

    if (!checkIn || !checkOut || !room) {
      setError('Please select check-in and check-out dates')
      return
    }

    setSubmitting(true)
    setError('')

    const bookingCode = `MJC-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
    const expiresAt = paymentMethod === 'pay_later' 
      ? new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString()
      : null

    const { error: bookingError } = await supabase
      .from('bookings')
      .insert({
        user_id: user.id,
        property_id: propertyId,
        room_id: room.id,
        check_in: format(checkIn, 'yyyy-MM-dd'),
        check_out: format(checkOut, 'yyyy-MM-dd'),
        adults,
        children,
        travel_mode: travelMode,
        payment_method: paymentMethod,
        payment_status: paymentMethod === 'online' ? 'processing' : 'pending',
        booking_status: paymentMethod === 'online' ? 'confirmed' : 'pending',
        total_price: totalPrice,
        booking_code: bookingCode,
        expires_at: expiresAt,
        special_requests: specialRequests || null,
      })

    if (bookingError) {
      setError(bookingError.message)
      setSubmitting(false)
      return
    }

    // Redirect to confirmation or payment page
    router.push(`/booking/confirmation?code=${bookingCode}`)
  }

  if (loading || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (error && !property) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Error</h2>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button asChild>
            <Link href="/properties">Browse Properties</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-20 pb-12">
        <div className="container mx-auto px-4">
          {/* Back Button */}
          <Button 
            variant="ghost" 
            className="mb-6"
            onClick={() => router.back()}
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to property
          </Button>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Form */}
            <div className="lg:col-span-2">
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Dates & Guests */}
                <Card>
                  <CardHeader>
                    <CardTitle>Trip Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Date Selection */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Check-in Date</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button variant="outline" className="w-full justify-start">
                              <CalendarIcon className="w-4 h-4 mr-2" />
                              {checkIn ? format(checkIn, 'MMM d, yyyy') : 'Select date'}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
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
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                      <div className="space-y-2">
                        <Label>Check-out Date</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button variant="outline" className="w-full justify-start">
                              <CalendarIcon className="w-4 h-4 mr-2" />
                              {checkOut ? format(checkOut, 'MMM d, yyyy') : 'Select date'}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            <Calendar
                              mode="single"
                              selected={checkOut}
                              onSelect={setCheckOut}
                              disabled={(date) => date <= (checkIn || new Date())}
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>

                    {/* Guests */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Adults</Label>
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-muted-foreground" />
                          <Input
                            type="number"
                            min={1}
                            max={room?.capacity_adults || 10}
                            value={adults}
                            onChange={(e) => setAdults(parseInt(e.target.value) || 1)}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Children</Label>
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-muted-foreground" />
                          <Input
                            type="number"
                            min={0}
                            max={room?.capacity_children || 6}
                            value={children}
                            onChange={(e) => setChildren(parseInt(e.target.value) || 0)}
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Travel Mode */}
                <Card>
                  <CardHeader>
                    <CardTitle>How will you arrive?</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <RadioGroup value={travelMode} onValueChange={(v) => setTravelMode(v as TravelMode)}>
                      <div className="grid md:grid-cols-2 gap-3">
                        {TRAVEL_MODES.map((mode) => (
                          <Label
                            key={mode.value}
                            htmlFor={mode.value}
                            className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                              travelMode === mode.value 
                                ? 'border-primary bg-primary/5' 
                                : 'border-border hover:border-primary/50'
                            }`}
                          >
                            <RadioGroupItem value={mode.value} id={mode.value} />
                            {mode.icon}
                            <div>
                              <div className="font-medium">{mode.label}</div>
                              <div className="text-xs text-muted-foreground">{mode.description}</div>
                            </div>
                          </Label>
                        ))}
                      </div>
                    </RadioGroup>
                  </CardContent>
                </Card>

                {/* Payment Method */}
                <Card>
                  <CardHeader>
                    <CardTitle>Payment Method</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <RadioGroup value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as PaymentMethod)}>
                      <div className="grid md:grid-cols-2 gap-3">
                        {PAYMENT_METHODS.map((method) => (
                          <Label
                            key={method.value}
                            htmlFor={method.value}
                            className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                              paymentMethod === method.value 
                                ? 'border-primary bg-primary/5' 
                                : 'border-border hover:border-primary/50'
                            }`}
                          >
                            <RadioGroupItem value={method.value} id={method.value} />
                            {method.icon}
                            <div>
                              <div className="font-medium">{method.label}</div>
                              <div className="text-xs text-muted-foreground">{method.description}</div>
                            </div>
                          </Label>
                        ))}
                      </div>
                    </RadioGroup>
                  </CardContent>
                </Card>

                {/* Special Requests */}
                <Card>
                  <CardHeader>
                    <CardTitle>Special Requests</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Textarea
                      placeholder="Any special requests? (e.g., early check-in, dietary requirements)"
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      rows={3}
                    />
                    <p className="text-xs text-muted-foreground mt-2">
                      Special requests cannot be guaranteed but we&apos;ll do our best to accommodate them.
                    </p>
                  </CardContent>
                </Card>

                {/* Error Message */}
                {error && (
                  <div className="p-4 rounded-xl bg-destructive/10 text-destructive">
                    {error}
                  </div>
                )}

                {/* Submit Button (Mobile) */}
                <div className="lg:hidden">
                  <Button 
                    type="submit" 
                    size="lg" 
                    className="w-full"
                    disabled={!checkIn || !checkOut || submitting}
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      `Complete Booking • ₱${totalPrice.toLocaleString()}`
                    )}
                  </Button>
                </div>
              </form>
            </div>

            {/* Booking Summary Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-4">
                {/* Property Card */}
                <Card>
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <div className="relative w-24 h-24 rounded-lg overflow-hidden shrink-0">
                        <Image
                          src={property?.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=200'}
                          alt={property?.name || 'Property'}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold line-clamp-1">{property?.name}</h3>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <MapPin className="w-3 h-3" />
                          <span className="line-clamp-1">{property?.city}</span>
                        </div>
                        {property?.rating && property.rating > 0 && (
                          <div className="flex items-center gap-1 mt-1">
                            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm">{property.rating.toFixed(1)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <Separator className="my-4" />
                    <div>
                      <div className="font-medium">{room?.name}</div>
                      <div className="text-sm text-muted-foreground">{room?.bed_type} Bed</div>
                    </div>
                  </CardContent>
                </Card>

                {/* Price Breakdown */}
                <Card>
                  <CardHeader>
                    <CardTitle>Price Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span>
                        ₱{room?.price_per_night.toLocaleString()} x {nights} night{nights !== 1 ? 's' : ''}
                      </span>
                      <span>₱{roomTotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Service fee</span>
                      <span>₱{serviceFee.toLocaleString()}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span className="text-primary">₱{totalPrice.toLocaleString()}</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Submit Button (Desktop) */}
                <div className="hidden lg:block">
                  <Button 
                    type="submit"
                    size="lg" 
                    className="w-full"
                    disabled={!checkIn || !checkOut || submitting}
                    onClick={handleSubmit}
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      'Complete Booking'
                    )}
                  </Button>
                  {!user && (
                    <p className="text-xs text-center text-muted-foreground mt-2">
                      You&apos;ll be asked to sign in to complete your booking
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
