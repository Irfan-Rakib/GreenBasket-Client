"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Building2, ShoppingCart, Star, DollarSign, Clock, List } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function SellerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({});

  useEffect(() => {
    apiFetch("/api/dashboard/seller/stats").then((d) => setStats(d.data || {}));
  }, []);

  if (user?.sellerStatus === "pending") {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl mx-auto text-center">
          <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center mx-auto mb-6">
            <Building2 className="w-8 h-8 text-yellow-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Seller Account Pending</h1>
          <p className="text-gray-500 mb-6">Your seller application is under review. You&apos;ll be able to create listings once approved.</p>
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
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Seller Application Rejected</h1>
          <p className="text-gray-500 mb-6">Your application was not approved. You can still buy as a regular user.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Seller Dashboard</h1>
            <p className="text-gray-500">Manage your listings and sales</p>
          </div>
          <Link href="/dashboard/seller/listings/create" className="px-4 py-2 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700">+ Add Listing</Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Listings</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalListings || 0}</p>
              </div>
              <List className="w-6 h-6 text-gray-400" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Active Listings</p>
                <p className="text-2xl font-bold text-gray-900">{stats.activeListings || 0}</p>
              </div>
              <Star className="w-6 h-6 text-gray-400" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Pending Listings</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pendingListings || 0}</p>
              </div>
              <Clock className="w-6 h-6 text-gray-400" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Sales</p>
                <p className="text-2xl font-bold text-gray-900">${stats.totalRevenue || 0}</p>
              </div>
              <DollarSign className="w-6 h-6 text-gray-400" />
            </div>
          </div>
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
                      <p className="text-sm text-gray-500">{order.listingId?.title || order.listingId}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">${order.amount}</p>
                      <span className={`text-xs font-medium ${order.status === "shipped" ? "text-green-600" : order.status === "pending" ? "text-yellow-600" : "text-gray-600"}`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
                {(stats.recentOrders || []).length === 0 && (
                  <p className="text-center text-gray-500 py-4">No orders yet.</p>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <Link href="/dashboard/seller/listings" className="block px-4 py-3 rounded-lg border border-gray-200 text-gray-700 text-center hover:bg-gray-50 transition-colors">My Listings</Link>
                <Link href="/dashboard/seller/sales" className="block px-4 py-3 rounded-lg border border-gray-200 text-gray-700 text-center hover:bg-gray-50 transition-colors">My Sales</Link>
                <Link href="/dashboard/seller/purchases" className="block px-4 py-3 rounded-lg border border-gray-200 text-gray-700 text-center hover:bg-gray-50 transition-colors">My Purchases</Link>
                <Link href="/dashboard/seller/profile" className="block px-4 py-3 rounded-lg border border-gray-200 text-gray-700 text-center hover:bg-gray-50 transition-colors">Profile</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
