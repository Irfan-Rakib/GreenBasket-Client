"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { formatTaka } from "@/lib/currency";
import { Users, Building2, Package, ShoppingCart, Banknote, Clock, Truck } from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    apiFetch("/api/dashboard/admin/stats")
      .then((d) => setStats(d.data || {}))
      .catch((err) => setError(err.data?.message || "Platform metrics could not be loaded."))
      .finally(() => setLoading(false));
  }, [reload]);

  const metrics = [
    { label: "Customers", value: stats.totalCustomers, icon: Users },
    { label: "Store managers", value: stats.totalStoreManagers, icon: Users },
    { label: "Stores", value: stats.totalStores, icon: Building2 },
    { label: "Products", value: stats.totalProducts, icon: Package },
    { label: "Total orders", value: stats.totalOrders, icon: ShoppingCart },
    { label: "Pending orders", value: stats.pendingOrders, icon: Clock },
    { label: "Delivered orders", value: stats.deliveredOrders, icon: Truck },
    { label: "Paid revenue", value: formatTaka(stats.totalRevenue), icon: Banknote },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">GreenBasket administration</h1>
          <p className="mt-1 text-sm text-gray-500">Review applications, keep local stores moving, and oversee marketplace activity.</p>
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
                <Icon className="w-6 h-6 text-gray-400" />
              </div>
            </div>
          ))}
          <Link href="/dashboard/admin/sellers" className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm transition-colors hover:border-green-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Pending manager applications</p>
                {loading
                  ? <span className="mt-2 block h-7 w-20 animate-pulse rounded bg-gray-200" aria-label="Loading pending applications" />
                  : <p className="text-2xl font-bold text-gray-900">{stats.pendingSellers ?? 0}</p>}
              </div>
              <Clock className="w-6 h-6 text-gray-400" />
            </div>
            <p className="mt-3 text-xs font-medium text-green-700">Open review queue</p>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Product status distribution</h2>
              <div className="space-y-3">
                {(stats.listingStatusDistribution || []).map((item) => (
                  <div key={item._id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">{item._id || "Unknown"}</span>
                    <span className="font-medium text-gray-900">{item.count}</span>
                  </div>
                ))}
                {!loading && (stats.listingStatusDistribution || []).length === 0 && (
                  <p className="rounded-lg bg-gray-50 px-3 py-4 text-sm text-gray-500">No product activity to report yet.</p>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Link href="/dashboard/admin/users" className="block rounded-lg border border-gray-200 px-3 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Manage users</Link>
                <Link href="/dashboard/admin/sellers" className="block rounded-lg border border-gray-200 px-3 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Manager applications</Link>
                <Link href="/dashboard/admin/stores" className="block rounded-lg border border-gray-200 px-3 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Manage stores</Link>
                <Link href="/dashboard/admin/listings" className="block rounded-lg border border-gray-200 px-3 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Manage products</Link>
                <Link href="/dashboard/admin/categories" className="block rounded-lg border border-gray-200 px-3 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Manage categories</Link>
                <Link href="/dashboard/admin/orders" className="block rounded-lg border border-gray-200 px-3 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Manage orders</Link>
                <Link href="/dashboard/admin/transactions" className="block rounded-lg border border-gray-200 px-3 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">View transactions</Link>
                <Link href="/dashboard/admin/reviews" className="block rounded-lg border border-gray-200 px-3 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Review customer feedback</Link>
                <Link href="/dashboard/user/profile" className="block rounded-lg border border-gray-200 px-3 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Admin profile</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
