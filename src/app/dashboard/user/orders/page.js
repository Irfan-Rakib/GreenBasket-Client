"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ArrowRight } from "lucide-react";
import { formatTaka } from "@/lib/currency";

export default function UserOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [cancellingId, setCancellingId] = useState("");

  useEffect(() => {
    apiFetch("/api/orders/").then((d) => {
      setOrders(d.data.orders || []);
      setLoading(false);
    }).catch((err) => {
      setError(err.data?.message || "Your orders could not be loaded.");
      setLoading(false);
    });
  }, []);

  const cancelOrder = async (order) => {
    if (!confirm("Cancel this order? Any reserved product stock will be returned.")) return;
    setCancellingId(order._id);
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
      setOrders((current) => current.map((item) => item._id === order._id
        ? {
          ...item,
          ...response.data,
          listing: response.data.listing || item.listing,
          buyer: response.data.buyer || item.buyer,
          seller: response.data.seller || item.seller,
          store: response.data.store || item.store,
        }
        : item));
      setNotice("Order cancelled.");
    } catch (err) {
      setError(err.data?.message || "The order could not be cancelled.");
    } finally {
      setCancellingId("");
    }
  };

  const statusBadge = (status) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-700",
      confirmed: "bg-blue-100 text-blue-700",
      preparing: "bg-amber-100 text-amber-700",
      out_for_delivery: "bg-indigo-100 text-indigo-700",
      shipped: "bg-indigo-100 text-indigo-700",
      delivered: "bg-green-100 text-green-700",
      cancelled: "bg-red-100 text-red-700",
      refunded: "bg-purple-100 text-purple-700",
    };
    return <span className={`px-2 py-1 rounded text-xs font-medium ${styles[status] || "bg-gray-100 text-gray-700"}`}>{status.replace(/_/g, " ")}</span>;
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">My orders</h1>
          <Link href="/dashboard/user" className="text-sm text-green-600 hover:underline">← Back to Dashboard</Link>
        </div>
        {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        {notice && <p role="status" className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{notice}</p>}

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Order ID</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Store</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Order date</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Amount</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Payment</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Status</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {(orders || []).map((order) => (
                  <tr key={order._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900 font-medium">#{order._id?.toString().slice(-6)}</td>
                    <td className="px-4 py-3 text-gray-700">{order.store?.name || "Local store"}</td>
                    <td className="px-4 py-3 text-gray-700">{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "—"}</td>
                    <td className="px-4 py-3 text-gray-900 font-medium">{formatTaka(order.amount)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${order.paymentStatus === "paid" ? "bg-green-100 text-green-700" : order.paymentStatus === "unpaid" ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"}`}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">{statusBadge(order.status)}</td>
                    <td className="px-4 py-3">
                      <Link href={`/dashboard/user/orders/${order._id}`} className="text-green-600 text-sm hover:underline flex items-center gap-1">
                        View Details <ArrowRight className="w-3 h-3" />
                      </Link>
                      {order.status === "pending" && order.paymentStatus !== "paid" && (
                        <button type="button" disabled={cancellingId === order._id} onClick={() => cancelOrder(order)} className="mt-1 text-xs font-medium text-red-700 hover:underline disabled:opacity-50">
                          {cancellingId === order._id ? "Cancelling…" : "Cancel order"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {(orders || []).length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">No orders yet. Your first grocery order will appear here.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
