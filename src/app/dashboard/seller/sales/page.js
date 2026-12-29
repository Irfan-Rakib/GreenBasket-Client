"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { formatTaka } from "@/lib/currency";

export default function SellerSales() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    apiFetch("/api/orders/seller").then((d) => {
      setOrders(d.data.orders || []);
      setLoading(false);
    }).catch((err) => {
      setError(err.data?.message || "Store orders could not be loaded.");
      setLoading(false);
    });
  }, []);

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

  const updateStatus = async (id, status) => {
    setBusyId(id);
    setError("");
    try {
      const response = await apiFetch(`/api/orders/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setOrders((current) => current.map((order) =>
        order._id === id
          ? {
            ...order,
            ...response.data,
            listing: response.data.listing || order.listing,
            buyer: response.data.buyer || order.buyer,
            seller: response.data.seller || order.seller,
            store: response.data.store || order.store,
          }
          : order
      ));
    } catch (err) {
      setError(err.data?.message || "The order status could not be updated.");
    } finally {
      setBusyId("");
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Store orders</h1>
        {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Order</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Date</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Buyer</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Products</th>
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
                    <td className="px-4 py-3 text-gray-700">{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "—"}</td>
                    <td className="px-4 py-3 text-gray-700">{order.buyer?.name || order.buyer?._id || order.buyerId}</td>
                    <td className="px-4 py-3 text-gray-700">{(order.items || []).map((item) => `${item.title} × ${item.quantity}`).join(", ") || order.listing?.title || "Order details"}</td>
                    <td className="px-4 py-3 text-gray-900 font-medium">{formatTaka(order.amount)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${order.paymentStatus === "paid" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">{statusBadge(order.status)}</td>
                    <td className="px-4 py-3">
                      {order.status === "pending" && (order.paymentMethod === "cod" || order.paymentStatus === "paid") && <button disabled={busyId === order._id} onClick={() => updateStatus(order._id, "confirmed")} className="text-xs px-3 py-1 rounded bg-green-600 text-white hover:bg-green-700 disabled:opacity-50">Confirm</button>}
                      {order.status === "confirmed" && <button disabled={busyId === order._id} onClick={() => updateStatus(order._id, "preparing")} className="text-xs px-3 py-1 rounded bg-green-600 text-white hover:bg-green-700 disabled:opacity-50">Start preparing</button>}
                      {order.status === "preparing" && <button disabled={busyId === order._id} onClick={() => updateStatus(order._id, "out_for_delivery")} className="text-xs px-3 py-1 rounded bg-green-600 text-white hover:bg-green-700 disabled:opacity-50">Send for delivery</button>}
                      {["pending", "confirmed"].includes(order.status) && (order.paymentMethod === "cod" || order.paymentStatus === "paid") && <button disabled={busyId === order._id} onClick={() => updateStatus(order._id, "cancelled")} className="ml-2 text-xs px-3 py-1 rounded border border-red-200 text-red-700 hover:bg-red-50 disabled:opacity-50">Cancel</button>}
                    </td>
                  </tr>
                ))}
                {(orders || []).length === 0 && (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">No orders have reached your store yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
