'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { ChevronLeft, ChevronRight, Grid, X } from 'lucide-react'

interface PropertyGalleryProps {
  images: string[]
  name: string
}

export function PropertyGallery({ images, name }: PropertyGalleryProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)

  const displayImages = images.length > 0 
    ? images 
    : ['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800']

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev === 0 ? displayImages.length - 1 : prev - 1))
  }

  const goToNext = () => {
    setCurrentIndex((prev) => (prev === displayImages.length - 1 ? 0 : prev + 1))
  }

  return (
    <>
      {/* Gallery Grid */}
      <div className="relative h-[50vh] md:h-[60vh]">
        <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-2 h-full">
          {/* Main Image */}
          <div 
            className="md:col-span-2 md:row-span-2 relative cursor-pointer"
            onClick={() => {
              setCurrentIndex(0)
              setIsOpen(true)
            }}
          >
            <Image
              src={displayImages[0]}
              alt={`${name} - Main`}
              fill
              className="object-cover"
              priority
            />
          </div>

          {/* Secondary Images */}
          {displayImages.slice(1, 5).map((image, index) => (
            <div 
              key={index}
              className="relative hidden md:block cursor-pointer"
              onClick={() => {
                setCurrentIndex(index + 1)
                setIsOpen(true)
              }}
            >
              <Image
                src={image}
                alt={`${name} - ${index + 2}`}
                fill
                className="object-cover"
              />
              {/* Show more overlay on last visible image */}
              {index === 3 && displayImages.length > 5 && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <span className="text-white font-semibold">
                    +{displayImages.length - 5} more
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Show All Button */}
        <Button
          variant="secondary"
          className="absolute bottom-4 right-4"
          onClick={() => setIsOpen(true)}
        >
          <Grid className="w-4 h-4 mr-2" />
          Show all photos
        </Button>
      </div>

      {/* Lightbox Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-5xl w-full h-[90vh] p-0 bg-black/95">
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Close Button */}
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-4 right-4 text-white hover:bg-white/10 z-50"
              onClick={() => setIsOpen(false)}
            >
              <X className="w-6 h-6" />
            </Button>

            {/* Image Counter */}
            <div className="absolute top-4 left-4 text-white text-sm z-50">
              {currentIndex + 1} / {displayImages.length}
            </div>

            {/* Previous Button */}
            <Button
              variant="ghost"
              size="icon"
              className="absolute left-4 text-white hover:bg-white/10 z-50"
              onClick={goToPrevious}
            >
              <ChevronLeft className="w-8 h-8" />
            </Button>

            {/* Current Image */}
            <div className="relative w-full h-full max-w-4xl max-h-[80vh]">
              <Image
                src={displayImages[currentIndex]}
                alt={`${name} - ${currentIndex + 1}`}
                fill
                className="object-contain"
              />
            </div>

            {/* Next Button */}
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-4 text-white hover:bg-white/10 z-50"
              onClick={goToNext}
            >
              <ChevronRight className="w-8 h-8" />
            </Button>

            {/* Thumbnails */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 overflow-x-auto max-w-full px-4">
              {displayImages.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`relative w-16 h-12 rounded overflow-hidden shrink-0 ${
                    index === currentIndex ? 'ring-2 ring-white' : 'opacity-60'
                  }`}
                >
                  <Image
                    src={image}
                    alt={`Thumbnail ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
