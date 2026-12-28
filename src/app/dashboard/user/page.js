"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ShoppingCart, Star, Building2, Shield, LayoutGrid, Clock, DollarSign } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function UserDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalOrders: 0, totalSpent: 0, wishlistCount: 0, recentOrders: [] });

  useEffect(() => {
    apiFetch("/api/dashboard/buyer/stats").then((d) => setStats(d.data || {}));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Buyer Dashboard</h1>
            <p className="text-gray-500">Welcome back, {user?.name}</p>
          </div>
          <Link href="/dashboard/user/profile" className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100">Profile</Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalOrders}</p>
              </div>
              <ShoppingCart className="w-6 h-6 text-gray-400" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Spent</p>
                <p className="text-2xl font-bold text-gray-900">${stats.totalAmountSpent || 0}</p>
              </div>
              <DollarSign className="w-6 h-6 text-gray-400" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Wishlist Items</p>
                <p className="text-2xl font-bold text-gray-900">{stats.wishlistCount}</p>
              </div>
              <Star className="w-6 h-6 text-gray-400" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Pending Orders</p>
                <p className="text-2xl font-bold text-gray-900">{stats.recentOrders?.filter((o) => o.status === "pending").length || 0}</p>
              </div>
              <Clock className="w-6 h-6 text-gray-400" />
            </div>
          </div>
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
                      <th className="pb-3 text-left text-gray-500 font-medium">Listing</th>
                      <th className="pb-3 text-left text-gray-500 font-medium">Amount</th>
                      <th className="pb-3 text-left text-gray-500 font-medium">Status</th>
                      <th className="pb-3 text-left text-gray-500 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(stats.recentOrders || []).map((order) => (
                      <tr key={order._id} className="border-b border-gray-100">
                        <td className="py-3 text-gray-900">#{order._id?.toString().slice(-6)}</td>
                        <td className="py-3 text-gray-700">{order.listingId?.title || order.listingId}</td>
                        <td className="py-3 text-gray-900 font-medium">${order.amount}</td>
                        <td className="py-3">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${order.status === "delivered" ? "bg-green-100 text-green-700" : order.status === "pending" ? "bg-yellow-100 text-yellow-700" : "bg-gray-100 text-gray-700"}`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="py-3">
                          <Link href={`/dashboard/user/orders/${order._id}`} className="text-green-600 hover:underline text-sm">View Details</Link>
                        </td>
                      </tr>
                    ))}
                    {(stats.recentOrders || []).length === 0 && (
                      <tr><td colSpan={5} className="py-4 text-center text-gray-500">No orders yet.</td></tr>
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
                <Link href="/browse" className="block px-4 py-3 rounded-lg bg-green-600 text-white text-center hover:bg-green-700 transition-colors">Browse Listings</Link>
                <Link href="/dashboard/user/orders" className="block px-4 py-3 rounded-lg border border-gray-200 text-gray-700 text-center hover:bg-gray-50 transition-colors">My Orders</Link>
                <Link href="/dashboard/user/wishlist" className="block px-4 py-3 rounded-lg border border-gray-200 text-gray-700 text-center hover:bg-gray-50 transition-colors">My Wishlist</Link>
                <Link href="/dashboard/user/reviews" className="block px-4 py-3 rounded-lg border border-gray-200 text-gray-700 text-center hover:bg-gray-50 transition-colors">My Reviews</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
