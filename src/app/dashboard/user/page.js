"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { formatTaka } from "@/lib/currency";
import { ShoppingCart, Star, LayoutGrid, Clock, Banknote, CheckCircle2, CircleX } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import UserAvatar from "@/components/UserAvatar";

export default function UserDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({ totalOrders: 0, totalAmountSpent: 0, pendingOrders: 0, completedOrders: 0, cancelledOrders: 0, wishlistCount: 0, recentOrders: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    apiFetch("/api/dashboard/buyer/stats")
      .then((d) => setStats(d.data || {}))
      .catch((err) => setError(err.data?.message || "Your account overview could not be loaded."))
      .finally(() => setLoading(false));
  }, [reload]);

  const metrics = [
    { label: "Total orders", value: stats.totalOrders, icon: ShoppingCart },
    { label: "Pending orders", value: stats.pendingOrders, icon: Clock },
    { label: "Completed orders", value: stats.completedOrders, icon: CheckCircle2 },
    { label: "Cancelled orders", value: stats.cancelledOrders, icon: CircleX },
    { label: "Total spent", value: formatTaka(stats.totalAmountSpent), icon: Banknote },
    { label: "Wishlist items", value: stats.wishlistCount, icon: Star },
  ];
  const orderStatusStyles = {
    cancelled: "bg-red-100 text-red-700",
    confirmed: "bg-blue-100 text-blue-700",
    delivered: "bg-green-100 text-green-700",
    out_for_delivery: "bg-indigo-100 text-indigo-700",
    preparing: "bg-amber-100 text-amber-700",
    refunded: "bg-purple-100 text-purple-700",
    shipped: "bg-indigo-100 text-indigo-700",
    pending: "bg-yellow-100 text-yellow-700",
  };

  useEffect(() => {
    if (user?.role === "admin") router.replace("/dashboard/admin");
    else if (user?.role === "seller" && user?.sellerStatus === "approved") router.replace("/dashboard/seller");
  }, [router, user?.role, user?.sellerStatus]);

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Your GreenBasket</h1>
            <p className="text-gray-500">Welcome back, {user?.name}</p>
          </div>
          <Link href="/dashboard/user/profile" className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100">
            <UserAvatar image={user?.profileImage} name={user?.name} size={28} />
            Profile
          </Link>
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
        {["pending", "rejected"].includes(user?.sellerStatus) && (
          <div className={`mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-5 py-4 ${user.sellerStatus === "pending" ? "border-amber-200 bg-amber-50" : "border-red-200 bg-red-50"}`}>
            <div>
              <p className={`font-semibold ${user.sellerStatus === "pending" ? "text-amber-900" : "text-red-900"}`}>
                Store manager application {user.sellerStatus}
              </p>
              <p className={`mt-1 text-sm ${user.sellerStatus === "pending" ? "text-amber-800" : "text-red-800"}`}>
                {user.sellerStatus === "pending" ? "Your application is being reviewed." : "You can update your details and apply again."}
              </p>
            </div>
            <Link href="/dashboard/user/apply" className="text-sm font-semibold text-[var(--gb-forest)] underline underline-offset-2">View application</Link>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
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
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <LayoutGrid className="w-5 h-5" /> Recent Orders
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="pb-3 text-left text-gray-500 font-medium">Order</th>
                      <th className="pb-3 text-left text-gray-500 font-medium">Store</th>
                      <th className="pb-3 text-left text-gray-500 font-medium">Placed</th>
                      <th className="pb-3 text-left text-gray-500 font-medium">Amount</th>
                      <th className="pb-3 text-left text-gray-500 font-medium">Status</th>
                      <th className="pb-3 text-left text-gray-500 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(stats.recentOrders || []).map((order) => (
                      <tr key={order._id} className="border-b border-gray-100">
                        <td className="py-3 text-gray-900">#{order._id?.toString().slice(-6)}</td>
                        <td className="py-3 text-gray-700">{order.store?.name || "Local store"}</td>
                        <td className="py-3 text-gray-700">{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "—"}</td>
                        <td className="py-3 text-gray-900 font-medium">{formatTaka(order.amount)}</td>
                        <td className="py-3">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${orderStatusStyles[order.status] || "bg-gray-100 text-gray-700"}`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="py-3">
                          <Link href={`/dashboard/user/orders/${order._id}`} className="text-green-600 hover:underline text-sm">View Details</Link>
                        </td>
                      </tr>
                    ))}
                    {!loading && (stats.recentOrders || []).length === 0 && (
                      <tr><td colSpan={6} className="py-4 text-center text-gray-500">No orders yet. Your first grocery order will appear here.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <Link href="/shop" className="block px-4 py-3 rounded-lg bg-green-600 text-white text-center hover:bg-green-700 transition-colors">Shop groceries</Link>
                <Link href="/dashboard/user/orders" className="block px-4 py-3 rounded-lg border border-gray-200 text-gray-700 text-center hover:bg-gray-50 transition-colors">My orders</Link>
                <Link href="/dashboard/user/wishlist" className="block px-4 py-3 rounded-lg border border-gray-200 text-gray-700 text-center hover:bg-gray-50 transition-colors">Saved products</Link>
                <Link href="/dashboard/user/reviews" className="block px-4 py-3 rounded-lg border border-gray-200 text-gray-700 text-center hover:bg-gray-50 transition-colors">My reviews</Link>
                {user?.sellerStatus === "pending" && <Link href="/dashboard/user/apply" className="block px-4 py-3 rounded-lg border border-gray-200 text-gray-700 text-center hover:bg-gray-50 transition-colors">Manager application status</Link>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
