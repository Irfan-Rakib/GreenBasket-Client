"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ShoppingCart, Truck, Clock, CheckCircle, Star, ArrowRight } from "lucide-react";

export default function UserOrderDetails() {
  const params = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    apiFetch(`/api/orders/${params.id}`).then((d) => {
      setOrder(d.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [params.id]);

  const handleMarkDelivered = async () => {
    await apiFetch(`/api/orders/${params.id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: "delivered" }),
    });
    window.location.reload();
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    await apiFetch(`/api/reviews/orders/${params.id}`, {
      method: "POST",
      body: JSON.stringify({
        rating: formData.get("rating"),
        comment: formData.get("comment"),
      }),
    });
    setReviewSubmitted(true);
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>
  );

  if (!order) return (
    <div className="min-h-screen flex items-center justify-center py-20 text-center">
      <h2 className="text-2xl font-bold text-gray-900">Order not found</h2>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <Link href="/dashboard/user/orders" className="text-sm text-green-600 hover:underline mb-4 inline-block">← Back to Orders</Link>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h1 className="text-2xl font-bold text-gray-900">Order #{order._id?.toString().slice(-6)}</h1>
            <p className="text-gray-500 text-sm">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
          </div>

          <div className="p-6">
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <h3 className="font-bold text-gray-900 mb-2">Listing</h3>
                <p className="text-gray-700">{order.listing?.title || order.listing?._id || order.listingId}</p>
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-2">Seller</h3>
                <p className="text-gray-700">{order.seller?.name || "Seller"}</p>
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-2">Amount</h3>
                <p className="text-2xl font-bold text-gray-900">${order.amount}</p>
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-2">Payment Status</h3>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${order.paymentStatus === "paid" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                  {order.paymentStatus}
                </span>
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-2">Order Status</h3>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${order.status === "delivered" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                  {order.status}
                </span>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg mb-6">
              <h3 className="font-bold text-gray-900 mb-3">Order Timeline</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-600"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Order Placed</p>
                    <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleString()}</p>
                  </div>
                </div>
                {order.status !== "pending" && (
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">Order Confirmed</p>
                      <p className="text-xs text-gray-500">Payment verified</p>
                    </div>
                  </div>
                )}
                {order.status === "shipped" || order.status === "delivered" && (
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-indigo-600"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">Shipped</p>
                      <p className="text-xs text-gray-500">On its way to you</p>
                    </div>
                  </div>
                )}
                {order.status === "delivered" && (
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-600"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">Delivered</p>
                      <p className="text-xs text-gray-500">Received successfully</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {order.status === "shipped" && (
              <button onClick={handleMarkDelivered} className="px-4 py-2 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700">
                Mark as Delivered
              </button>
            )}

            {order.paymentStatus === "unpaid" && order.status === "pending" && (
              <Link href={`/checkout?listingId=${order.listing?._id || order.listingId}`} className="ml-3 inline-block px-4 py-2 rounded-lg border border-green-600 text-green-700 font-medium hover:bg-green-50">
                Retry Payment
              </Link>
            )}

            {order.status === "delivered" && order.paymentStatus === "paid" && !reviewSubmitted && (
              <div className="mt-6 p-4 border border-green-200 rounded-lg bg-green-50">
                <h3 className="font-bold text-green-900 mb-3">Leave a Review</h3>
                <form onSubmit={handleSubmitReview} className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Rating (1-5)</label>
                    <select name="rating" className="w-full px-3 py-2 border border-gray-300 rounded-lg">
                      <option value="5">5 Stars</option>
                      <option value="4">4 Stars</option>
                      <option value="3">3 Stars</option>
                      <option value="2">2 Stars</option>
                      <option value="1">1 Star</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Comment</label>
                    <textarea name="comment" rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
                  </div>
                  <button type="submit" className="px-4 py-2 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700">Submit Review</button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
