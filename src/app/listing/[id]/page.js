"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ShoppingCart, Phone, Mail, MapPin, Star, ChevronRight, ShieldCheck } from "lucide-react";

export default function ListingDetail() {
  const router = useRouter();
  const params = useParams();
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch(`/api/listings/${params.id}`)
      .then((d) => {
        setListing(d.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
    apiFetch(`/api/reviews/listing/${params.id}`)
      .then((d) => setReviews(d.data || []))
      .catch(() => setReviews([]));
  }, [params.id]);

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center py-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
    </div>
  );

  if (!listing) return (
    <div className="min-h-screen flex flex-col items-center justify-center py-20 text-center">
      <h2 className="text-2xl font-bold text-gray-900">Listing not found</h2>
      <Link href="/browse" className="mt-4 text-green-600 hover:underline">Back to browse</Link>
    </div>
  );

  const handleBuyNow = () => {
    if (listing.status !== "approved") {
      alert("This listing is not available for purchase.");
      return;
    }
    router.push(`/checkout?listingId=${listing._id}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav className="flex items-center gap-1 text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-green-600">Home</Link>
          <ChevronRight size={14} />
          <Link href="/browse" className="hover:text-green-600">Browse</Link>
          <ChevronRight size={14} />
          <span className="text-gray-900">{listing.title}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="h-80 bg-gray-100 relative">
              {(listing.images && listing.images.length > 0) ? (
                <img src={listing.images[0]} alt={listing.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded uppercase">
                  {listing.status}
                </span>
                <span className="bg-gray-100 text-gray-600 text-xs font-bold px-2 py-0.5 rounded uppercase">
                  {listing.condition}
                </span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{listing.title}</h1>
              <p className="text-gray-500 text-lg mb-4">${listing.price}</p>
              <p className="text-gray-700 leading-relaxed mb-4">{listing.description}</p>

              <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold">Category</p>
                  <p className="text-gray-900">{listing.category?.name || "General"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold">Location</p>
                  <p className="text-gray-900">{listing.location}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold">Condition</p>
                  <p className="text-gray-900">{listing.condition}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold">Views</p>
                  <p className="text-gray-900">{listing.views}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h3 className="font-bold text-gray-900 mb-4">Purchase</h3>
              <div className="flex items-center gap-4 mb-6">
                <span className="text-xl font-bold text-gray-900">${listing.price}</span>
                <span className="text-sm text-gray-500">Quantity: 1</span>
              </div>
              <button
                onClick={handleBuyNow}
                disabled={listing.status !== "approved"}
                className="w-full py-4 rounded-lg font-bold text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                <ShoppingCart className="w-5 h-5" />
                {listing.status === "approved" ? "Buy Now" : "Not Available"}
              </button>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold">
                  {(listing.seller?.businessName || listing.seller?.name || "S").charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">{listing.seller?.businessName || listing.seller?.name || "Seller"}</h3>
                  <p className="text-sm text-gray-500">{listing.seller?.location || "Location not provided"}</p>
                </div>
                <ShieldCheck className="w-4 h-4 text-green-600 ml-auto" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h3 className="font-bold text-gray-900 mb-4">Reviews ({reviews.length})</h3>
              {reviews.length === 0 ? (
                <p className="text-sm text-gray-500">No reviews yet.</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review._id} className="border-b border-gray-100 pb-3 last:border-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-900">{review.reviewer?.name || "Buyer"}</p>
                        <span className="text-yellow-500 text-sm">{"★".repeat(review.rating)}</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{review.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
