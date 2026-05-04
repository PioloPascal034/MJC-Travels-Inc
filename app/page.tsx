import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { SearchBox } from '@/components/search/search-box'
import { PropertyCard } from '@/components/properties/property-card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import Image from 'next/image'
import { 
  MapPin, 
  Shield, 
  CreditCard, 
  Headphones,
  ChevronRight,
  Plane,
  Hotel,
  Umbrella
} from 'lucide-react'
import type { Property } from '@/lib/types'

const DESTINATIONS = [
  { name: 'Boracay', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600', properties: 45 },
  { name: 'Palawan', image: 'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=600', properties: 38 },
  { name: 'Cebu', image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=600', properties: 52 },
  { name: 'Siargao', image: 'https://images.unsplash.com/photo-1502680390725-be18f1a377f6?w=600', properties: 28 },
  { name: 'Baguio', image: 'https://images.unsplash.com/photo-1587213811864-46e59f6873b1?w=600', properties: 35 },
  { name: 'Manila', image: 'https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?w=600', properties: 120 },
]

const FEATURES = [
  {
    icon: Shield,
    title: 'Secure Booking',
    description: 'Your payments and personal data are protected with bank-level security.',
  },
  {
    icon: CreditCard,
    title: 'Flexible Payment',
    description: 'Pay online, pay later, or face-to-face. Multiple e-wallet options available.',
  },
  {
    icon: Headphones,
    title: '24/7 Support',
    description: 'Our help desk team is available round the clock for any assistance.',
  },
  {
    icon: MapPin,
    title: 'Best Locations',
    description: 'Handpicked accommodations in the most beautiful spots across the Philippines.',
  },
]

export default async function HomePage() {
  const supabase = await createClient()
  
  const { data: featuredProperties } = await supabase
    .from('properties')
    .select(`
      *,
      rooms (price_per_night)
    `)
    .eq('is_active', true)
    .eq('is_featured', true)
    .order('star_rating', { ascending: false })
    .limit(6)

  // Transform to include min_price
  const propertiesWithPrice: Property[] = (featuredProperties || []).map((p) => ({
    ...p,
    min_price: p.rooms && p.rooms.length > 0 
      ? Math.min(...p.rooms.map((r: { price_per_night: number }) => r.price_per_night))
      : undefined,
  }))

  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1920"
            alt="Beautiful Philippine Beach"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/60" />
        </div>

        {/* Content */}
        <div className="relative z-10 container mx-auto px-4 py-20 pt-32">
          <div className="max-w-4xl mx-auto text-center mb-12">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 text-balance">
              Discover Paradise in the Philippines
            </h1>
            <p className="text-xl md:text-2xl text-white/90 mb-8 text-pretty">
              From pristine beaches to mountain retreats, find your perfect escape with MJC Travels
            </p>
          </div>

          {/* Search Box */}
          <div className="max-w-4xl mx-auto">
            <SearchBox variant="hero" />
          </div>

          {/* Quick Stats */}
          <div className="flex flex-wrap justify-center gap-8 mt-12">
            <div className="flex items-center gap-3 text-white">
              <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Hotel className="w-6 h-6" />
              </div>
              <div>
                <div className="font-bold text-2xl">500+</div>
                <div className="text-sm text-white/80">Properties</div>
              </div>
            </div>
            <div className="flex items-center gap-3 text-white">
              <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <div className="font-bold text-2xl">50+</div>
                <div className="text-sm text-white/80">Destinations</div>
              </div>
            </div>
            <div className="flex items-center gap-3 text-white">
              <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Umbrella className="w-6 h-6" />
              </div>
              <div>
                <div className="font-bold text-2xl">10K+</div>
                <div className="text-sm text-white/80">Happy Guests</div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-8 h-12 rounded-full border-2 border-white/50 flex items-start justify-center p-2">
            <div className="w-1.5 h-3 rounded-full bg-white/80" />
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold mb-2">Popular Destinations</h2>
              <p className="text-muted-foreground">Explore the most visited places in the Philippines</p>
            </div>
            <Button variant="ghost" asChild className="hidden md:flex">
              <Link href="/destinations">
                View All <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {DESTINATIONS.map((dest) => (
              <Link
                key={dest.name}
                href={`/properties?destination=${dest.name}`}
                className="group relative aspect-[3/4] rounded-2xl overflow-hidden"
              >
                <Image
                  src={dest.image}
                  alt={dest.name}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <h3 className="font-semibold text-lg">{dest.name}</h3>
                  <p className="text-sm text-white/80">{dest.properties} properties</p>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-6 text-center md:hidden">
            <Button variant="outline" asChild>
              <Link href="/destinations">
                View All Destinations <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold mb-2">Featured Properties</h2>
              <p className="text-muted-foreground">Handpicked accommodations for an unforgettable stay</p>
            </div>
            <Button variant="ghost" asChild className="hidden md:flex">
              <Link href="/properties">
                View All <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {propertiesWithPrice.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>

          <div className="mt-8 text-center md:hidden">
            <Button asChild>
              <Link href="/properties">
                Browse All Properties <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Why Choose MJC Travels?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We make booking your dream vacation simple, secure, and stress-free
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <Plane className="w-12 h-12 mx-auto mb-6 opacity-80" />
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready for Your Next Adventure?
          </h2>
          <p className="text-lg opacity-90 max-w-2xl mx-auto mb-8">
            Join thousands of travelers who have discovered the beauty of the Philippines with MJC Travels
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" asChild>
              <Link href="/properties">Explore Properties</Link>
            </Button>
            <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground/50 hover:bg-primary-foreground/10" asChild>
              <Link href="/auth/sign-up">Create Account</Link>
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
