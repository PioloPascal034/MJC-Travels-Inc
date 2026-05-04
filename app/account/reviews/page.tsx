"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Star, Edit, Trash2, MapPin } from "lucide-react"
import { format } from "date-fns"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { createClient } from "@/lib/supabase/client"
import type { Review, Property, Booking } from "@/lib/types"

type ReviewWithDetails = Review & {
  property: Property
  booking: Booking
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<ReviewWithDetails[]>([])
  const [pendingReviews, setPendingReviews] = useState<(Booking & { property: Property })[]>([])
  const [loading, setLoading] = useState(true)
  const [editReview, setEditReview] = useState<ReviewWithDetails | null>(null)
  const [deleteReview, setDeleteReview] = useState<ReviewWithDetails | null>(null)
  const [newReviewBooking, setNewReviewBooking] = useState<(Booking & { property: Property }) | null>(null)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchReviews()
  }, [])

  const fetchReviews = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      // Fetch existing reviews
      const { data: reviewsData } = await supabase
        .from("reviews")
        .select(`
          *,
          property:properties(*),
          booking:bookings(*)
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })

      if (reviewsData) {
        setReviews(reviewsData as ReviewWithDetails[])
      }

      // Fetch completed bookings without reviews
      const { data: bookingsData } = await supabase
        .from("bookings")
        .select(`
          *,
          property:properties(*)
        `)
        .eq("user_id", user.id)
        .eq("booking_status", "completed")

      if (bookingsData) {
        const reviewedBookingIds = reviewsData?.map(r => r.booking_id) || []
        const pending = bookingsData.filter(b => !reviewedBookingIds.includes(b.id))
        setPendingReviews(pending as (Booking & { property: Property })[])
      }
    }
    setLoading(false)
  }

  const handleSubmitReview = async () => {
    if (!newReviewBooking) return
    setSaving(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const { error } = await supabase
        .from("reviews")
        .insert({
          booking_id: newReviewBooking.id,
          user_id: user.id,
          property_id: newReviewBooking.property_id,
          rating,
          comment,
        })

      if (!error) {
        fetchReviews()
        setNewReviewBooking(null)
        setRating(5)
        setComment("")
      }
    }
    setSaving(false)
  }

  const handleUpdateReview = async () => {
    if (!editReview) return
    setSaving(true)

    const supabase = createClient()
    const { error } = await supabase
      .from("reviews")
      .update({ rating, comment })
      .eq("id", editReview.id)

    if (!error) {
      setReviews(reviews.map(r => 
        r.id === editReview.id ? { ...r, rating, comment } : r
      ))
      setEditReview(null)
    }
    setSaving(false)
  }

  const handleDeleteReview = async () => {
    if (!deleteReview) return
    setSaving(true)

    const supabase = createClient()
    const { error } = await supabase
      .from("reviews")
      .delete()
      .eq("id", deleteReview.id)

    if (!error) {
      setReviews(reviews.filter(r => r.id !== deleteReview.id))
      setDeleteReview(null)
    }
    setSaving(false)
  }

  const StarRating = ({ value, onChange }: { value: number; onChange?: (v: number) => void }) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange?.(star)}
          disabled={!onChange}
          className={`${onChange ? "cursor-pointer" : "cursor-default"}`}
        >
          <Star
            className={`h-6 w-6 ${star <= value ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
          />
        </button>
      ))}
    </div>
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Reviews</h1>
        <p className="text-muted-foreground">Share your experiences with other travelers</p>
      </div>

      {/* Pending Reviews */}
      {pendingReviews.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Pending Reviews</h2>
          {pendingReviews.map((booking) => (
            <Card key={booking.id} className="border-border/50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden">
                      <Image
                        src={booking.property.images?.[0] || "/placeholder.jpg"}
                        alt={booking.property.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <h3 className="font-medium">{booking.property.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        Stayed {format(new Date(booking.check_in), "MMM d")} - {format(new Date(booking.check_out), "MMM d, yyyy")}
                      </p>
                    </div>
                  </div>
                  <Button onClick={() => {
                    setNewReviewBooking(booking)
                    setRating(5)
                    setComment("")
                  }}>
                    Write Review
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Existing Reviews */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Your Reviews ({reviews.length})</h2>
        {reviews.length === 0 ? (
          <Card className="border-border/50">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Star className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="font-semibold text-lg">No reviews yet</h3>
              <p className="text-muted-foreground text-center mt-1">
                Complete a stay to share your experience!
              </p>
            </CardContent>
          </Card>
        ) : (
          reviews.map((review) => (
            <Card key={review.id} className="border-border/50">
              <CardContent className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative w-full sm:w-32 h-32 rounded-lg overflow-hidden flex-shrink-0">
                    <Image
                      src={review.property.images?.[0] || "/placeholder.jpg"}
                      alt={review.property.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link 
                          href={`/properties/${review.property_id}`}
                          className="font-semibold text-lg hover:text-primary transition-colors"
                        >
                          {review.property.name}
                        </Link>
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                          <MapPin className="h-4 w-4" />
                          {review.property.city}, {review.property.country}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => {
                            setEditReview(review)
                            setRating(review.rating)
                            setComment(review.comment || "")
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => setDeleteReview(review)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <StarRating value={review.rating} />
                      <span className="text-sm text-muted-foreground">
                        {format(new Date(review.created_at), "MMM d, yyyy")}
                      </span>
                    </div>
                    {review.comment && (
                      <p className="mt-3 text-muted-foreground">{review.comment}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* New Review Dialog */}
      <Dialog open={!!newReviewBooking} onOpenChange={() => setNewReviewBooking(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Write a Review</DialogTitle>
            <DialogDescription>
              Share your experience at {newReviewBooking?.property.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Rating</label>
              <StarRating value={rating} onChange={setRating} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Your Review</label>
              <Textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell us about your stay..."
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewReviewBooking(null)}>
              Cancel
            </Button>
            <Button onClick={handleSubmitReview} disabled={saving}>
              {saving ? "Submitting..." : "Submit Review"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Review Dialog */}
      <Dialog open={!!editReview} onOpenChange={() => setEditReview(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Review</DialogTitle>
            <DialogDescription>
              Update your review for {editReview?.property.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Rating</label>
              <StarRating value={rating} onChange={setRating} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Your Review</label>
              <Textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell us about your stay..."
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditReview(null)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateReview} disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Review Dialog */}
      <Dialog open={!!deleteReview} onOpenChange={() => setDeleteReview(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Review</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete your review for {deleteReview?.property.name}? 
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteReview(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteReview} disabled={saving}>
              {saving ? "Deleting..." : "Delete Review"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
