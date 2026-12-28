"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import Link from "next/link";
import { Star, Trash2 } from "lucide-react";

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/admin/reviews")
      .then((d) => {
        setReviews(d.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const deleteReview = async (id) => {
    if (!confirm("Delete this review?")) return;
    await apiFetch(`/api/reviews/${id}`, { method: "DELETE" });
    setReviews(reviews.filter((r) => r._id !== id));
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Manage Reviews</h1>
          <Link href="/dashboard/admin" className="text-sm text-green-600 hover:underline">← Back</Link>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Listing</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Reviewer</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Rating</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Comment</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(reviews || []).slice(0, 100).map((r) => (
                  <tr key={r._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900 font-medium">{r.listing?.title || r.listingId}</td>
                    <td className="px-4 py-3 text-gray-700">{r.reviewer?.name || r.reviewerId}</td>
                    <td className="px-4 py-3 text-gray-900 font-medium">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <span key={s} className={`text-xs ${s <= (r.rating || 0) ? "text-yellow-400" : "text-gray-300"}`}>★</span>
                      ))}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{r.comment || "No comment"}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => deleteReview(r._id)} className="text-xs px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700">Delete</button>
                    </td>
                  </tr>
                ))}
                {(reviews || []).length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">No reviews found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}