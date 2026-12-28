"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Star, ArrowRight, Trash2 } from "lucide-react";

export default function UserReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/orders/").then((d) => {
      const orders = d.data.orders || [];
      const delivered = orders.filter((o) => o.status === "delivered" && o.paymentStatus === "paid");
      setReviews(delivered.map((o) => ({ order: o, reviewed: o._id })));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">My Reviews</h1>
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          {(reviews || []).length > 0 ? (
            <div className="space-y-4">
              {(reviews || []).map((item) => (
                <div key={item.order._id} className="p-4 border border-gray-200 rounded-lg flex justify-between items-start">
                  <div>
                    <p className="font-medium text-gray-900">{item.order.listingId?.title || item.order.listingId}</p>
                    <p className="text-sm text-gray-500">Order #{item.order._id?.toString().slice(-6)}</p>
                    <div className="flex items-center gap-1 mt-2">
                      {[1,2,3,4,5].map((star) => (
                        <Star key={star} className="w-4 h-4 fill-yellow-300 text-yellow-400" />
                      ))}
                    </div>
                  </div>
                  <Link href={`/dashboard/user/orders/${item.order._id}`} className="text-sm text-green-600 hover:underline flex items-center gap-1">
                    View Order <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Star className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">No reviews yet</h3>
              <p className="text-gray-500">Reviews appear here after you receive delivered orders.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
