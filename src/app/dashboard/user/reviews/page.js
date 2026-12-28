"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import { Star, ArrowRight, Trash2 } from "lucide-react";

export default function UserReviews() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.push("/login");
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const data = await apiFetch(`/api/reviews/user/${user._id || user.id}`);
        if (cancelled) return;
        setReviews(data.data || []);
      } catch (err) {
        if (cancelled) return;
        if (err.status === 401) router.push("/login");
      } finally {
        if (!cancelled) setLoadingReviews(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loading, user, router]);

  const handleDelete = async (id) => {
    if (!confirm("Delete this review?")) return;
    setDeletingId(id);
    try {
      await apiFetch(`/api/reviews/${id}`, { method: "DELETE" });
      setReviews((prev) => prev.filter((review) => review._id !== id));
    } catch (err) {
      alert(err.message || "Failed to delete review");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading || loadingReviews) return (
    <div className="min-h-screen flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">My Reviews</h1>
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          {(reviews || []).length > 0 ? (
            <div className="space-y-4">
              {(reviews || []).map((review) => (
                <div key={review._id} className="p-4 border border-gray-200 rounded-lg flex justify-between items-start">
                  <div>
                    <Link href={`/listing/${review.listingId?._id || review.listingId}`} className="font-medium text-gray-900 hover:text-green-700">
                      {review.listing?.title || review.listingId?.title || "Listing"}
                    </Link>
                    <p className="text-sm text-gray-500">
                      Reviewed by {review.reviewer?.name || "You"} · {new Date(review.createdAt).toLocaleDateString()}
                    </p>
                    <div className="flex items-center gap-0.5 mt-2">
                      {[1,2,3,4,5].map((star) => (
                        <Star key={star} className={`w-4 h-4 ${star <= review.rating ? "fill-yellow-300 text-yellow-400" : "text-gray-300"}`} />
                      ))}
                    </div>
                    {review.comment && <p className="mt-2 text-sm text-gray-700">{review.comment}</p>}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Link href={`/listing/${review.listingId?._id || review.listingId}`} className="text-sm text-green-600 hover:underline flex items-center gap-1">
                      View Listing <ArrowRight className="w-3 h-3" />
                    </Link>
                    <button
                      onClick={() => handleDelete(review._id)}
                      disabled={deletingId === review._id}
                      className="text-xs text-red-600 hover:text-red-700 disabled:opacity-50 flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> {deletingId === review._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Star className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">No reviews yet</h3>
              <p className="text-gray-500">Your reviews will appear here after you purchase and receive an order.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}