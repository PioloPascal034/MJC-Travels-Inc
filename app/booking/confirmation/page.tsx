import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'
import { 
  CheckCircle, 
  Clock, 
  MapPin, 
  Calendar, 
  Users, 
  CreditCard,
  Copy,
  Download,
  Mail,
  Phone
} from 'lucide-react'

interface ConfirmationPageProps {
  searchParams: Promise<{ code?: string }>
}

export default async function ConfirmationPage({ searchParams }: ConfirmationPageProps) {
  const { code } = await searchParams
  
  if (!code) {
    redirect('/properties')
  }

  const supabase = await createClient()

  const { data: booking, error } = await supabase
    .from('bookings')
    .select(`
      *,
      property:properties (*),
      room:rooms (*)
    `)
    .eq('booking_code', code)
    .single()

  if (error || !booking) {
    redirect('/properties')
  }

  const isPending = booking.payment_status === 'pending'
  const isPayLater = booking.payment_method === 'pay_later'
  const isF2F = booking.payment_method === 'f2f'

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-24 pb-12">
        <div className="container mx-auto px-4 max-w-3xl">
          {/* Success Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Booking Confirmed!</h1>
            <p className="text-muted-foreground">
              Thank you for your booking. Your confirmation details are below.
            </p>
          </div>

          {/* Booking Code */}
          <Card className="mb-6 bg-primary/5 border-primary/20">
            <CardContent className="p-6 text-center">
              <div className="text-sm text-muted-foreground mb-1">Booking Reference</div>
              <div className="text-2xl font-mono font-bold text-primary tracking-wider">
                {booking.booking_code}
              </div>
              <Button variant="ghost" size="sm" className="mt-2">
                <Copy className="w-4 h-4 mr-2" />
                Copy Code
              </Button>
            </CardContent>
          </Card>

          {/* Payment Status Banner */}
          {isPending && (
            <Card className="mb-6 border-orange-200 bg-orange-50">
              <CardContent className="p-4 flex items-center gap-4">
                <Clock className="w-8 h-8 text-orange-600 shrink-0" />
                <div>
                  <div className="font-semibold text-orange-800">
                    {isPayLater && 'Payment Due Within 48 Hours'}
                    {isF2F && 'Pay at Check-in'}
                  </div>
                  <div className="text-sm text-orange-700">
                    {isPayLater && `Please complete your payment before ${format(new Date(booking.expires_at), 'MMM d, yyyy h:mm a')}`}
                    {isF2F && 'Present your booking code at the front desk to complete payment'}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Booking Details */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Booking Details</span>
                <Badge variant={booking.booking_status === 'confirmed' ? 'default' : 'secondary'}>
                  {booking.booking_status}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Property Info */}
              <div className="flex gap-4">
                <div className="relative w-32 h-24 rounded-lg overflow-hidden shrink-0">
                  <Image
                    src={booking.property?.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=300'}
                    alt={booking.property?.name || 'Property'}
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{booking.property?.name}</h3>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    <span>{booking.property?.address}, {booking.property?.city}</span>
                  </div>
                  <div className="mt-2 text-sm">
                    <span className="font-medium">{booking.room?.name}</span>
                    <span className="text-muted-foreground"> • {booking.room?.bed_type} Bed</span>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Dates and Guests */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <div className="font-medium">Check-in</div>
                    <div className="text-muted-foreground">
                      {format(new Date(booking.check_in), 'EEEE, MMM d, yyyy')}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      After {booking.property?.check_in_time || '14:00'}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <div className="font-medium">Check-out</div>
                    <div className="text-muted-foreground">
                      {format(new Date(booking.check_out), 'EEEE, MMM d, yyyy')}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Before {booking.property?.check_out_time || '12:00'}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <div className="font-medium">Guests</div>
                    <div className="text-muted-foreground">
                      {booking.adults} adult{booking.adults !== 1 ? 's' : ''}
                      {booking.children > 0 && `, ${booking.children} child${booking.children !== 1 ? 'ren' : ''}`}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CreditCard className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <div className="font-medium">Payment</div>
                    <div className="text-muted-foreground capitalize">
                      {booking.payment_method.replace(/_/g, ' ')}
                    </div>
                    <div className={`text-sm ${booking.payment_status === 'paid' ? 'text-green-600' : 'text-orange-600'}`}>
                      {booking.payment_status === 'paid' ? 'Paid' : 'Pending'}
                    </div>
                  </div>
                </div>
              </div>

              {booking.special_requests && (
                <>
                  <Separator />
                  <div>
                    <div className="font-medium mb-1">Special Requests</div>
                    <p className="text-muted-foreground text-sm">{booking.special_requests}</p>
                  </div>
                </>
              )}

              <Separator />

              {/* Total Price */}
              <div className="flex justify-between items-center text-lg">
                <span className="font-medium">Total Amount</span>
                <span className="font-bold text-primary">₱{parseFloat(booking.total_price).toLocaleString()}</span>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="grid md:grid-cols-2 gap-4 mb-8">
            <Button variant="outline" className="w-full">
              <Download className="w-4 h-4 mr-2" />
              Download Confirmation
            </Button>
            <Button variant="outline" className="w-full">
              <Mail className="w-4 h-4 mr-2" />
              Email Confirmation
            </Button>
          </div>

          {/* Help Section */}
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">Need Help?</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-primary" />
                  <div>
                    <div className="font-medium">Call Us</div>
                    <div className="text-sm text-muted-foreground">+63 2 8888 7777</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-primary" />
                  <div>
                    <div className="font-medium">Email Support</div>
                    <div className="text-sm text-muted-foreground">support@mjctravels.com</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Return Button */}
          <div className="text-center mt-8">
            <Button asChild size="lg">
              <Link href="/account/bookings">View All Bookings</Link>
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
