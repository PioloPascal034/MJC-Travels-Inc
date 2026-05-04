import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { SearchBox } from '@/components/search/search-box'
import { PropertyCard } from '@/components/properties/property-card'
import { PropertyFilters } from '@/components/properties/property-filters'
import { Skeleton } from '@/components/ui/skeleton'
import type { Property, PropertyType } from '@/lib/types'


export const dynamic = 'force-dynamic'

interface SearchParams {
  destination?: string
  checkIn?: string
  checkOut?: string
  adults?: string
  children?: string
  type?: PropertyType
  minPrice?: string
  maxPrice?: string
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
      rooms (*)
    `)
    .eq('is_active', true)

  // ✅ Search only valid columns: city, name, address
  if (searchParams.destination) {
    query = query.or(
      `city.ilike.%${searchParams.destination}%,name.ilike.%${searchParams.destination}%,address.ilike.%${searchParams.destination}%`
    )
  }

  if (searchParams.type) {
    query = query.eq('type', searchParams.type)
  }

  const { data, error } = await query.order('created_at', { ascending: false })

  // 🚨 Proper error handling (STOP if error exists)
  if (error) {
    console.error('Supabase error:', error.message)
    return (
      <div className="text-center py-12 text-red-500">
        Failed to load properties
      </div>
    )
  }

  // 💰 Compute min price safely
  let properties: Property[] = (data || []).map((property: any) => {
    const min_price =
      property.rooms?.length > 0
        ? Math.min(...property.rooms.map((r: any) => r.price_per_night))
        : undefined

    return {
      ...property,
      min_price,
    }
  })

  // 💰 Price filters (client-side safe)
  if (searchParams.minPrice) {
    const min = Number(searchParams.minPrice)
    properties = properties.filter(
      (p) => p.min_price !== undefined && p.min_price >= min
    )
  }

  if (searchParams.maxPrice) {
    const max = Number(searchParams.maxPrice)
    properties = properties.filter(
      (p) => p.min_price !== undefined && p.min_price <= max
    )
  }

  if (properties.length === 0) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-semibold mb-2">No properties found</h3>
        <p className="text-muted-foreground">
          Try changing your filters or destination
        </p>
      </div>
    )
  }

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {properties.map((property) => (
        <PropertyCard key={property.id} property={property} />
      ))}
    </div>
  )
}

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-20">
        {/* Search */}
        <div className="bg-muted/50 border-b">
          <div className="container mx-auto px-4 py-6">
            <SearchBox variant="compact" />
          </div>
        </div>

        <div className="container mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8">
          
          {/* Filters */}
          <aside className="lg:w-64 shrink-0">
            <PropertyFilters />
          </aside>

          {/* Grid */}
          <div className="flex-1">
            <h1 className="text-2xl font-bold mb-6">
              {searchParams.destination
                ? `Properties in ${searchParams.destination}`
                : 'All Properties'}
            </h1>

            <Suspense fallback={<PropertyGridSkeleton />}>
              <PropertyGrid searchParams={searchParams} />
            </Suspense>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  )
}