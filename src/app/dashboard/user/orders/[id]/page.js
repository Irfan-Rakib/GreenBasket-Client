"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { formatTaka } from "@/lib/currency";

export default function UserOrderDetails() {
  const params = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    apiFetch(`/api/orders/${params.id}`).then((d) => {
      setOrder(d.data);
      setLoading(false);
    }).catch((err) => {
      setError(err.data?.message || "We could not load this order.");
      setLoading(false);
    });
  }, [params.id]);

  const handleMarkDelivered = async () => {
    setUpdating(true);
    try {
      const response = await apiFetch(`/api/orders/${params.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "delivered" }),
      });
      setOrder((current) => ({
        ...current,
        status: response.data.status,
        paymentStatus: response.data.paymentStatus,
      }));
      setError("");
      setNotice("Delivery confirmed.");
    } catch (err) {
      setError(err.data?.message || "The order could not be marked as delivered.");
    } finally {
      setUpdating(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!confirm("Cancel this order? Any reserved product stock will be returned.")) return;
    setUpdating(true);
    setError("");
    setNotice("");
    try {
      const response = order.paymentMethod === "stripe"
        ? await apiFetch("/api/payments/cancel", {
          method: "POST",
          body: JSON.stringify({ orderId: order._id }),
        })
        : await apiFetch(`/api/orders/${order._id}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status: "cancelled" }),
        });
      setOrder((current) => ({
        ...current,
        ...response.data,
        listing: response.data.listing || current.listing,
        buyer: response.data.buyer || current.buyer,
        seller: response.data.seller || current.seller,
        store: response.data.store || current.store,
      }));
      setNotice("Order cancelled.");
    } catch (err) {
      setError(err.data?.message || "The order could not be cancelled.");
    } finally {
      setUpdating(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    setUpdating(true);
    try {
      await apiFetch(`/api/reviews/orders/${params.id}`, {
        method: "POST",
        body: JSON.stringify({
          rating: formData.get("rating"),
          comment: formData.get("comment"),
        }),
      });
      setReviewSubmitted(true);
      setError("");
    } catch (err) {
      setError(err.data?.message || "Your review could not be submitted.");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>
  );

  if (!order) return (
    <div className="min-h-screen flex items-center justify-center py-20 text-center">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">{error || "Order not found"}</h2>
        <Link href="/dashboard/user/orders" className="mt-3 inline-block text-sm text-green-700 hover:underline">Back to orders</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        {notice && <p role="status" className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{notice}</p>}
        <Link href="/dashboard/user/orders" className="text-sm text-green-600 hover:underline mb-4 inline-block">← Back to Orders</Link>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h1 className="text-2xl font-bold text-gray-900">Order #{order._id?.toString().slice(-6)}</h1>
            <p className="text-gray-500 text-sm">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
          </div>

          <div className="p-6">
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <h3 className="font-bold text-gray-900 mb-2">Products</h3>
                <ul className="space-y-1 text-gray-700">
                  {(order.items || []).map((item) => (
                    <li key={item.productId}>{item.title} × {item.quantity} {item.unit}</li>
                  ))}
                  {(!order.items || order.items.length === 0) && <li>{order.listing?.title || order.listing?._id || order.listingId}</li>}
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-2">Store</h3>
                <p className="text-gray-700">{order.store?.name || order.seller?.name || "Local store"}</p>
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-2">Amount</h3>
                <p className="text-2xl font-bold text-gray-900">{formatTaka(order.amount)}</p>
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
                  {order.status.replace(/_/g, " ")}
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
                {!["pending", "cancelled", "refunded"].includes(order.status) && (
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">Order Confirmed</p>
                      <p className="text-xs text-gray-500">Accepted by the store</p>
                    </div>
                  </div>
                )}
                {["out_for_delivery", "shipped", "delivered"].includes(order.status) && (
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-indigo-600"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">Out for delivery</p>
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

            {(order.status === "out_for_delivery" || order.status === "shipped") && (
              <button disabled={updating} onClick={handleMarkDelivered} className="px-4 py-2 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 disabled:opacity-60">
                {updating ? "Updating…" : "Mark as delivered"}
              </button>
            )}
            {order.status === "pending" && order.paymentStatus !== "paid" && (
              <button disabled={updating} onClick={handleCancelOrder} className="px-4 py-2 rounded-lg border border-red-200 text-red-700 font-medium hover:bg-red-50 disabled:opacity-60">
                {updating ? "Updating…" : "Cancel order"}
              </button>
            )}

            {order.paymentMethod === "stripe" && order.paymentStatus === "unpaid" && order.status === "pending" && (
              <Link href="/cart" className="ml-3 inline-block px-4 py-2 rounded-lg border border-green-600 text-green-700 font-medium hover:bg-green-50">
                Return to cart to retry payment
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
                  <button type="submit" disabled={updating} className="px-4 py-2 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 disabled:opacity-60">{updating ? "Submitting…" : "Submit review"}</button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
