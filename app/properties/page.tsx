import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { SearchBox } from '@/components/search/search-box'
import { PropertyCard } from '@/components/properties/property-card'
import { PropertyFilters } from '@/components/properties/property-filters'
import { Skeleton } from '@/components/ui/skeleton'
import type { Property, PropertyType } from '@/lib/types'

interface SearchParams {
  destination?: string
  checkIn?: string
  checkOut?: string
  adults?: string
  children?: string
  type?: PropertyType
  minPrice?: string
  maxPrice?: string
  rating?: string
  facilities?: string
}

function PropertyGridSkeleton() {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="space-y-4">
          <Skeleton className="aspect-[4/3] rounded-xl" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </div>
  )
}

async function PropertyGrid({ searchParams }: { searchParams: SearchParams }) {
  const supabase = await createClient()
  
  let query = supabase
    .from('properties')
    .select(`
      *,
      rooms (price_per_night)
    `)
    .eq('is_active', true)

  // Apply filters
  if (searchParams.destination) {
    query = query.or(`city.ilike.%${searchParams.destination}%,location.ilike.%${searchParams.destination}%,name.ilike.%${searchParams.destination}%`)
  }

  if (searchParams.type) {
    query = query.eq('type', searchParams.type)
  }

  if (searchParams.rating) {
    query = query.gte('rating', parseFloat(searchParams.rating))
  }

  if (searchParams.facilities) {
    const facilities = searchParams.facilities.split(',')
    query = query.contains('facilities', facilities)
  }

  const { data: properties, error } = await query.order('rating', { ascending: false })

  if (error) {
    // Log full error details including non-enumerable props for debugging
    console.error('Error fetching properties:', error, Object.getOwnPropertyNames(error || {}))
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Error loading properties. Please try again.</p>
        {process.env.NODE_ENV !== 'production' && (
          <pre className="mt-4 text-xs text-left max-w-xl mx-auto bg-muted/10 p-3 rounded">
            {JSON.stringify(error, Object.getOwnPropertyNames(error || {}), 2)}
          </pre>
        )}
      </div>
    )
  }

  // Transform to include min_price and apply price filters
  let propertiesWithPrice: Property[] = (properties || []).map((p) => ({
    ...p,
    min_price: p.rooms && p.rooms.length > 0 
      ? Math.min(...p.rooms.map((r: { price_per_night: number }) => r.price_per_night))
      : undefined,
  }))

  // Apply price filters client-side (since we need min_price calculation)
  if (searchParams.minPrice) {
    propertiesWithPrice = propertiesWithPrice.filter(
      p => p.min_price && p.min_price >= parseFloat(searchParams.minPrice!)
    )
  }
  if (searchParams.maxPrice) {
    propertiesWithPrice = propertiesWithPrice.filter(
      p => p.min_price && p.min_price <= parseFloat(searchParams.maxPrice!)
    )
  }

  if (propertiesWithPrice.length === 0) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-semibold mb-2">No properties found</h3>
        <p className="text-muted-foreground">
          Try adjusting your search filters or explore different destinations
        </p>
      </div>
    )
  }

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {propertiesWithPrice.map((property) => (
        <PropertyCard key={property.id} property={property} />
      ))}
    </div>
  )
}

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-20">
        {/* Search Header */}
        <div className="bg-muted/50 border-b">
          <div className="container mx-auto px-4 py-6">
            <SearchBox variant="compact" />
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar Filters */}
            <aside className="lg:w-64 shrink-0">
              <PropertyFilters />
            </aside>

            {/* Property Grid */}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold">
                  {params.destination 
                    ? `Properties in ${params.destination}`
                    : 'All Properties'
                  }
                </h1>
              </div>

              <Suspense fallback={<PropertyGridSkeleton />}>
                <PropertyGrid searchParams={params} />
              </Suspense>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
