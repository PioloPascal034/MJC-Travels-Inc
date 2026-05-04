import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { PropertyGallery } from '@/components/properties/property-gallery'
import { PropertyInfo } from '@/components/properties/property-info'
import { RoomList } from '@/components/properties/room-list'
import { PropertyReviews } from '@/components/properties/property-reviews'
import { PropertyMap } from '@/components/properties/property-map'
import type { Property, Room, Review } from '@/lib/types'

interface PropertyPageProps {
  params: Promise<{ id: string }>
  searchParams: Promise<{ checkIn?: string; checkOut?: string; adults?: string; children?: string }>
}

export default async function PropertyPage({ params, searchParams }: PropertyPageProps) {
  const { id } = await params
  const search = await searchParams
  const supabase = await createClient()

  // Fetch property with rooms
  const { data: property, error } = await supabase
    .from('properties')
    .select(`
      *,
      rooms (*)
    `)
    .eq('id', id)
    .single()

  if (error || !property) {
    notFound()
  }

  // Fetch reviews with profile info
  const { data: reviews } = await supabase
    .from('reviews')
    .select(`
      *,
      profile:profiles (first_name, last_name, avatar_url)
    `)
    .eq('property_id', id)
    .order('created_at', { ascending: false })
    .limit(10)

  const typedProperty = property as Property & { rooms: Room[] }
  const typedReviews = (reviews || []) as (Review & { profile: { first_name: string | null; last_name: string | null; avatar_url: string | null } })[]

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-16">
        {/* Gallery */}
        <PropertyGallery images={typedProperty.images || []} name={typedProperty.name} />

        <div className="container mx-auto px-4 py-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Property Info */}
              <PropertyInfo property={typedProperty} />

              {/* Rooms */}
              <section>
                <h2 className="text-2xl font-bold mb-6">Available Rooms</h2>
                <RoomList 
                  rooms={typedProperty.rooms || []} 
                  propertyId={typedProperty.id}
                  checkIn={search.checkIn}
                  checkOut={search.checkOut}
                />
              </section>

              {/* Reviews */}
              <section>
                <h2 className="text-2xl font-bold mb-6">
                  Guest Reviews
                  {typedReviews.length > 0 && (
                    <span className="text-muted-foreground font-normal text-lg ml-2">
                      ({typedReviews.length})
                    </span>
                  )}
                </h2>
                <PropertyReviews 
                  reviews={typedReviews} 
                  averageRating={typedProperty.star_rating || 0} 
                />
              </section>
            </div>

            {/* Sidebar - Map and Quick Info */}
            <div className="space-y-6">
              {/* Map */}
              {typedProperty.latitude && typedProperty.longitude && (
                <PropertyMap 
                  lat={typedProperty.latitude} 
                  lng={typedProperty.longitude}
                  name={typedProperty.name}
                  address={typedProperty.address || ''}
                />
              )}

              {/* Property Info */}
              <div className="glass-strong p-6 rounded-xl">
                <h3 className="font-semibold mb-4">Property Details</h3>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>Type: {typedProperty.type}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>Location: {typedProperty.city}, {typedProperty.country}</span>
                  </li>
                  {typedProperty.star_rating && (
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span>{typedProperty.star_rating}-Star Rating</span>
                    </li>
                  )}
                </ul>
              </div>

              {/* Cancellation Policy */}
              <div className="glass-strong p-6 rounded-xl">
                <h3 className="font-semibold mb-2">Cancellation Policy</h3>
                <p className="text-sm text-muted-foreground">
                  Free cancellation up to 24 hours before check-in. No refund for late cancellations.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
