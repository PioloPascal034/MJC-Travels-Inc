"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Calendar, MapPin, Users, Clock, QrCode, X, AlertCircle } from "lucide-react"
import { format, differenceInHours, isPast } from "date-fns"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { createClient } from "@/lib/supabase/client"
import type { Booking, Property, Room } from "@/lib/types"

type BookingWithDetails = Booking & {
  property: Property
  room: Room
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  completed: "bg-blue-100 text-blue-800",
  expired: "bg-gray-100 text-gray-800",
}

const paymentStatusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  processing: "bg-blue-100 text-blue-800",
  paid: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
  refunded: "bg-purple-100 text-purple-800",
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<BookingWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [cancelBooking, setCancelBooking] = useState<BookingWithDetails | null>(null)
  const [qrBooking, setQrBooking] = useState<BookingWithDetails | null>(null)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    fetchBookings()
  }, [])

  const fetchBookings = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const { data } = await supabase
        .from("bookings")
        .select(`
          *,
          property:properties(*),
          room:rooms(*)
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })

      if (data) {
        setBookings(data as BookingWithDetails[])
      }
    }
    setLoading(false)
  }

  const handleCancel = async () => {
    if (!cancelBooking) return
    setCancelling(true)

    const supabase = createClient()
    const { error } = await supabase
      .from("bookings")
      .update({ booking_status: "cancelled" })
      .eq("id", cancelBooking.id)

    if (!error) {
      setBookings(bookings.map(b => 
        b.id === cancelBooking.id ? { ...b, booking_status: "cancelled" } : b
      ))
    }
    setCancelling(false)
    setCancelBooking(null)
  }

  const upcomingBookings = bookings.filter(b => 
    !isPast(new Date(b.check_in)) && b.booking_status !== "cancelled"
  )
  const pastBookings = bookings.filter(b => 
    isPast(new Date(b.check_in)) || b.booking_status === "cancelled"
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  const BookingCard = ({ booking }: { booking: BookingWithDetails }) => {
    const hoursUntilExpiry = booking.expires_at 
      ? differenceInHours(new Date(booking.expires_at), new Date())
      : null

    return (
      <Card className="overflow-hidden border-border/50">
        <CardContent className="p-0">
          <div className="flex flex-col sm:flex-row">
            <div className="relative w-full sm:w-48 h-48 sm:h-auto flex-shrink-0">
              <Image
                src={booking.property.images?.[0] || "/placeholder.jpg"}
                alt={booking.property.name}
                fill
                className="object-cover"
              />
            </div>
            <div className="flex-1 p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-lg">{booking.property.name}</h3>
                  <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                    <MapPin className="h-4 w-4" />
                    {booking.property.city}, {booking.property.country}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">{booking.room.name}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge className={statusColors[booking.booking_status]}>
                    {booking.booking_status}
                  </Badge>
                  <Badge className={paymentStatusColors[booking.payment_status]}>
                    {booking.payment_status}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Check-in</p>
                  <p className="font-medium flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {format(new Date(booking.check_in), "MMM d, yyyy")}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Check-out</p>
                  <p className="font-medium flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {format(new Date(booking.check_out), "MMM d, yyyy")}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Guests</p>
                  <p className="font-medium flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {booking.adults} Adults{booking.children > 0 && `, ${booking.children} Children`}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Total</p>
                  <p className="font-semibold text-primary">
                    PHP {booking.total_price.toLocaleString()}
                  </p>
                </div>
              </div>

              {hoursUntilExpiry !== null && hoursUntilExpiry > 0 && booking.payment_status === "pending" && (
                <div className="mt-4 flex items-center gap-2 text-sm text-amber-600 bg-amber-50 px-3 py-2 rounded-lg">
                  <Clock className="h-4 w-4" />
                  Payment expires in {hoursUntilExpiry} hours
                </div>
              )}

              <div className="flex flex-wrap gap-2 mt-4">
                {booking.booking_code && booking.booking_status !== "cancelled" && (
                  <Button variant="outline" size="sm" onClick={() => setQrBooking(booking)}>
                    <QrCode className="h-4 w-4 mr-2" />
                    Show QR Code
                  </Button>
                )}
                <Link href={`/properties/${booking.property_id}`}>
                  <Button variant="outline" size="sm">View Property</Button>
                </Link>
                {booking.booking_status === "pending" && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="text-destructive hover:text-destructive"
                    onClick={() => setCancelBooking(booking)}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Bookings</h1>
        <p className="text-muted-foreground">View and manage your reservations</p>
      </div>

      {bookings.length === 0 ? (
        <Card className="border-border/50">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="font-semibold text-lg">No bookings yet</h3>
            <p className="text-muted-foreground text-center mt-1">
              Start exploring properties and make your first booking!
            </p>
            <Link href="/properties" className="mt-4">
              <Button>Explore Properties</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="upcoming">
          <TabsList>
            <TabsTrigger value="upcoming">Upcoming ({upcomingBookings.length})</TabsTrigger>
            <TabsTrigger value="past">Past ({pastBookings.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="upcoming" className="space-y-4 mt-4">
            {upcomingBookings.length === 0 ? (
              <Card className="border-border/50">
                <CardContent className="py-8 text-center text-muted-foreground">
                  No upcoming bookings
                </CardContent>
              </Card>
            ) : (
              upcomingBookings.map(booking => (
                <BookingCard key={booking.id} booking={booking} />
              ))
            )}
          </TabsContent>
          <TabsContent value="past" className="space-y-4 mt-4">
            {pastBookings.length === 0 ? (
              <Card className="border-border/50">
                <CardContent className="py-8 text-center text-muted-foreground">
                  No past bookings
                </CardContent>
              </Card>
            ) : (
              pastBookings.map(booking => (
                <BookingCard key={booking.id} booking={booking} />
              ))
            )}
          </TabsContent>
        </Tabs>
      )}

      {/* Cancel Dialog */}
      <Dialog open={!!cancelBooking} onOpenChange={() => setCancelBooking(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              Cancel Booking
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel your booking at {cancelBooking?.property.name}? 
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelBooking(null)}>
              Keep Booking
            </Button>
            <Button variant="destructive" onClick={handleCancel} disabled={cancelling}>
              {cancelling ? "Cancelling..." : "Yes, Cancel"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* QR Code Dialog */}
      <Dialog open={!!qrBooking} onOpenChange={() => setQrBooking(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Booking QR Code</DialogTitle>
            <DialogDescription>
              Show this QR code at the help desk for face-to-face payments
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center py-6">
            <div className="bg-white p-4 rounded-xl border">
              {/* Placeholder QR - in production use a QR library */}
              <div className="w-48 h-48 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyMSAyMSI+PHBhdGggZmlsbD0iIzAwMCIgZD0iTTAgMGg3djdIMFYwem0yIDJoM3YzSDJWMnptMTIgMGgzdjNoLTNWMnptLTEyLTJoMXYxSDJWMHptMSAxaDJ2MUgzVjF6bTItMWgxdjFINVYwem0xIDFoMXYxSDZWMXptMS0xaDFWMUg3VjB6bTEgMWgxdjFIOFYxem0wIDFoMXYxSDhWMnptMSAwaDFWMkg5VjN6bTEtMWgxdjFIMTBWMnptMSAxaDFWNGgtMVYzem0xIDBoMXYxSDEyVjN6bTEtMWgxVjNoLTFWMnptMSAwaDFWM2gtMVYyem0xIDBoMXYxaC0xVjJ6bTEgMGgxdjFoLTFWMnptMCAxaDFWMmgtMVYzem0tMyAwaDF2MWgtMVYzem0xIDBoMXYxaC0xVjN6bS0zIDBoMXYxaC0xVjN6bTEgMGgxdjFoLTFWM3ptMSAwaDFWNGgtMVYzem0xIDFoMVY1aC0xVjR6bTEgMGgxdjFoLTFWNHptMSAxaDFWNmgtMVY1em0wIDFoMXYxaC0xVjZ6bS0yIDBoMXYxaC0xVjZ6bTEgMGgxdjFoLTFWNnptLTIgMGgxdjFoLTFWNnptMSAxaDFWN2gtMVY3em0tMiAwaDFWOGgtMVY3em0xIDBWN2gxVjhoLTFWOHptMSAwaDFWOGgtMVY4em0tMy0xaDFWOGgtMVY3em0tMSAxaDFWOUg4Vjh6bTAgMWgxVjloLTFWOXptMCAwaDFoMVY5SDl6bTEgMGgxdjFoLTFWOXptMSAxaDF2MWgtMVYxMHptLTMgMGgxdjFIN3YtMXptMCAxaDFWMTJIN1YxMXptLTEgMGgxdjFINnYtMXptMSAxaDFWMTNoLTFWMTJ6bS0xIDBoMVYxM0g2VjEyem0wIDFoMVYxNEg2VjEzem0xIDBoMXYxaC0xVjEzem0xIDBoMXYxSDh2LTF6bTEgMGgxdjFIOXYtMXptMSAwaDFWMTRoLTFWMTN6bTEgMGgxVjE0aC0xVjEzem0xIDBWMTNoMXYxaC0xem0xIDBoMXYxaC0xVjEzem0tNSAxaDFWMTVIOVYxNHptMSAxaDFWMTZoLTFWMTV6bS0xIDBoMXYxaC0xVjE1em0tMSAwaDFWMTZoLTFWMTV6bTAtMWgxVjE1SDhWMTR6bS0xIDBoMVYxNUg3VjE0em0wIDFoMXYxSDdWMTV6bS0xIDBoMVYxNkg2VjE1em0tMSAwaDFWMTZINVYxNXptMCAxaDFWMTdINVYxNnptMSAxaDFWMThoLTFWMTd6bS0xIDBoMVYxOEg1VjE3em0wIDFoMVYxOUg1VjE4em0xIDBoMVYxOWgtMVYxOHptMSAwaDFWMTlIN1YxOHptMCAxaDFWMjBIN1YxOXptMSAwaDFWMjBIOFYxOXptMSAwaDFWMjBoLTFWMTl6bTEgMGgxVjIwaC0xVjE5em0xLTFoMVYxOWgtMVYxOHptMCAxaDF2MWgtMVYxOXptMSAwaDFWMjBoLTFWMTl6bTEtMWgxVjE5aC0xVjE4em0xIDFoMVYyMGgtMVYxOXptMSAwaDFWMjBoLTFWMTl6bS0xIDBoMVYyMGgtMVYxOXptMC0xaDF2MWgtMVYxOHptLTIgMGgxdjFoLTFWMTh6bTEgMGgxVjE5aC0xVjE4em0tMi0xaDFWMThoLTFWMTd6bTEgMGgxdjFoLTFWMTd6bTAgMWgxVjE5aC0xVjE4em0xLTFoMXYxaC0xVjE3em0xIDFoMVYxOWgtMVYxOHptMCAwaDFWMTloLTFWMTh6bS0zLTFoMXYxSDl2LTF6bTAtMWgxdjFIOVYxNnptMSAwaDFWMTdoLTFWMTZ6bTEgMGgxVjE3aC0xVjE2em0xIDBoMVYxN2gtMVYxNnptMCAxaDFWMThoLTFWMTd6bTEgMGgxVjE4aC0xVjE3em0wLTFoMVYxN2gtMVYxNnptMS0xaDFWMTZoLTFWMTV6bTAtMWgxVjE1aC0xVjE0em0wLTFoMVYxNGgtMVYxM3ptMCAxaDF2MWgtMVYxNHptMCAxaDFWMTZoLTFWMTV6bTEgMGgxVjE2aC0xVjE1em0wLTFoMVYxNWgtMVYxNHptMS0xaDF2MWgtMVYxM3ptMSAwaDFWMTRoLTFWMTN6bTAgMWgxVjE1aC0xVjE0em0xIDBoMVYxNWgtMVYxNHptMCAxaDFWMTZoLTFWMTV6bTAgMGgxVjE2aC0xVjE1em0tMSAxaDFWMTdoLTFWMTZ6bTEgMGgxVjE3aC0xVjE2em0wIDFoMXYxaC0xVjE3em0xIDBoMVYxOGgtMVYxN3ptMCAxaDFWMTloLTFWMTh6bTAgMGgxVjE5aC0xVjE4em0tMSAxaDFWMjBoLTFWMTl6bTEgMGgxVjIwaC0xVjE5eiIvPjwvc3ZnPg==')] bg-contain"></div>
            </div>
            <p className="mt-4 text-center text-sm text-muted-foreground">
              Booking Code: <span className="font-mono font-bold">{qrBooking?.booking_code}</span>
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
