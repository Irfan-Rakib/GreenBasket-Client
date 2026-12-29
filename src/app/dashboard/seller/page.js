"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { formatTaka } from "@/lib/currency";
import { Building2, Star, Banknote, Clock, List, CircleAlert, ShoppingCart, Truck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function SellerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    apiFetch("/api/dashboard/seller/stats")
      .then((d) => setStats(d.data || {}))
      .catch((err) => setError(err.data?.message || "Store metrics could not be loaded."))
      .finally(() => setLoading(false));
  }, [reload]);

  const metrics = [
    { label: "Total products", value: stats.totalListings, icon: List },
    { label: "Available products", value: stats.availableProducts, icon: Star },
    { label: "Low-stock products", value: stats.lowStockProducts, icon: CircleAlert },
    { label: "Out of stock", value: stats.outOfStockProducts, icon: CircleAlert },
    { label: "Total orders", value: stats.totalOrders, icon: ShoppingCart },
    { label: "Pending orders", value: stats.pendingOrders, icon: Clock },
    { label: "Completed orders", value: stats.completedOrders, icon: Truck },
    { label: "Paid sales", value: formatTaka(stats.totalSales), icon: Banknote },
  ];

  if (user?.sellerStatus === "pending") {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl mx-auto text-center">
          <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center mx-auto mb-6">
            <Building2 className="w-8 h-8 text-yellow-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Store manager application pending</h1>
          <p className="text-gray-500 mb-6">An administrator will review your application before you can manage a grocery store.</p>
          <Link href="/dashboard/user/apply" className="inline-flex rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800">Check application status</Link>
        </div>
      </div>
    );
  }

  if (user?.sellerStatus === "rejected") {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl mx-auto text-center">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-6">
            <Building2 className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Store manager application rejected</h1>
          <p className="text-gray-500 mb-6">Your application was not approved. You can still shop as a customer.</p>
          <Link href="/dashboard/user/apply" className="inline-flex rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-800 hover:bg-white">Review or apply again</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Store manager dashboard</h1>
            <p className="text-gray-500">Keep your products stocked and neighborhood orders moving.</p>
          </div>
          <Link href="/dashboard/seller/listings/create" className="px-4 py-2 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700">+ Add product</Link>
        </div>

        {error && (
          <div role="alert" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <span>{error}</span>
            <button type="button" onClick={() => {
              setLoading(true);
              setError("");
              setReload((current) => current + 1);
            }} className="font-semibold underline underline-offset-2">Try again</button>
          </div>
        )}
        {!user?.storeId && (
          <p className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Your manager account is approved. An administrator must assign a store before you can manage products and orders.
          </p>
        )}
        <p className="mb-6 rounded-xl border border-gray-200 bg-white px-5 py-4 text-sm leading-6 text-gray-600">
          Your workflow: keep product details and stock current, then confirm and advance incoming orders from the orders page.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {metrics.map(({ label, value, icon: Icon }) => (
            <div key={label} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-gray-500 text-sm">{label}</p>
                  {loading
                    ? <span className="mt-2 block h-7 w-20 animate-pulse rounded bg-gray-200" aria-label={`Loading ${label.toLowerCase()}`} />
                    : <p className="text-2xl font-bold text-gray-900">{value ?? 0}</p>}
                </div>
                <Icon className="w-6 h-6 shrink-0 text-gray-400" />
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Orders</h2>
              <div className="space-y-3">
                {(stats.recentOrders || []).slice(0, 5).map((order) => (
                  <div key={order._id} className="p-3 border border-gray-100 rounded-lg flex justify-between items-center">
                    <div>
                      <p className="font-medium text-gray-900">#{order._id?.toString().slice(-6)}</p>
                      <p className="text-sm text-gray-500">{order.buyer?.name || "Customer"}</p>
                      <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                      <p className="text-sm text-gray-500">{order.items?.map((item) => item.title).join(", ") || order.listing?.title || "Grocery order"}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">{formatTaka(order.amount)}</p>
                      <span className={`text-xs font-medium ${order.status === "out_for_delivery" ? "text-green-600" : order.status === "pending" ? "text-yellow-600" : "text-gray-600"}`}>
                      {order.status?.replace(/_/g, " ") || "Status unavailable"}
                      </span>
                    </div>
                  </div>
                ))}
                {!loading && (stats.recentOrders || []).length === 0 && (
                  <p className="text-center text-gray-500 py-4">No orders yet.</p>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <Link href="/dashboard/seller/listings" className="block px-4 py-3 rounded-lg border border-gray-200 text-gray-700 text-center hover:bg-gray-50 transition-colors">Manage products</Link>
                <Link href="/dashboard/seller/listings/create" className="block px-4 py-3 rounded-lg border border-gray-200 text-gray-700 text-center hover:bg-gray-50 transition-colors">Add a product</Link>
                <Link href="/dashboard/seller/sales" className="block px-4 py-3 rounded-lg border border-gray-200 text-gray-700 text-center hover:bg-gray-50 transition-colors">Store orders</Link>
                <Link href="/dashboard/seller/store" className="block px-4 py-3 rounded-lg border border-gray-200 text-gray-700 text-center hover:bg-gray-50 transition-colors">Store profile</Link>
                <Link href="/dashboard/seller/profile" className="block px-4 py-3 rounded-lg border border-gray-200 text-gray-700 text-center hover:bg-gray-50 transition-colors">Profile</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
