'use client'

import { useEffect, useRef, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { MapPin, ExternalLink } from 'lucide-react'

interface PropertyMapProps {
  lat: number
  lng: number
  name: string
  address: string
}

export function PropertyMap({ lat, lng, name, address }: PropertyMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [mapLoaded, setMapLoaded] = useState(false)
  const [mapError, setMapError] = useState(false)

  useEffect(() => {
    if (!mapRef.current || mapLoaded) return

    // Check if Google Maps API key is available
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
    
    if (!apiKey) {
      // Show fallback static map or placeholder
      setMapError(true)
      return
    }

    // Load Google Maps script
    const script = document.createElement('script')
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`
    script.async = true
    script.defer = true
    
    script.onload = () => {
      if (mapRef.current && window.google) {
        const map = new window.google.maps.Map(mapRef.current, {
          center: { lat, lng },
          zoom: 15,
          styles: [
            {
              featureType: 'poi',
              elementType: 'labels',
              stylers: [{ visibility: 'off' }],
            },
          ],
        })

        new window.google.maps.Marker({
          position: { lat, lng },
          map,
          title: name,
        })

        setMapLoaded(true)
      }
    }

    script.onerror = () => {
      setMapError(true)
    }

    document.head.appendChild(script)

    return () => {
      // Cleanup script on unmount
      const existingScript = document.querySelector(`script[src^="https://maps.googleapis.com"]`)
      if (existingScript && existingScript.parentNode) {
        existingScript.parentNode.removeChild(existingScript)
      }
    }
  }, [lat, lng, name, mapLoaded])

  const openInGoogleMaps = () => {
    window.open(
      `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
      '_blank'
    )
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <MapPin className="w-5 h-5 text-primary" />
          Location
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Map Container */}
        <div 
          ref={mapRef}
          className="w-full h-48 rounded-lg bg-muted overflow-hidden"
        >
          {mapError && (
            <div className="w-full h-full flex flex-col items-center justify-center bg-muted/50">
              <MapPin className="w-8 h-8 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground text-center px-4">
                Map preview unavailable
              </p>
              <Button
                variant="link"
                size="sm"
                onClick={openInGoogleMaps}
                className="mt-2"
              >
                View on Google Maps
                <ExternalLink className="w-3 h-3 ml-1" />
              </Button>
            </div>
          )}
          {!mapLoaded && !mapError && (
            <div className="w-full h-full flex items-center justify-center">
              <div className="animate-pulse text-muted-foreground text-sm">
                Loading map...
              </div>
            </div>
          )}
        </div>

        {/* Address */}
        {address && (
          <p className="text-sm text-muted-foreground">{address}</p>
        )}

        {/* Open in Maps Button */}
        <Button 
          variant="outline" 
          className="w-full" 
          onClick={openInGoogleMaps}
        >
          <ExternalLink className="w-4 h-4 mr-2" />
          Open in Google Maps
        </Button>
      </CardContent>
    </Card>
  )
}

// Extend Window interface for Google Maps
declare global {
  interface Window {
    google: typeof google
  }
}
