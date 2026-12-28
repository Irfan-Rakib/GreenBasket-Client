"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Users, Building2, List, ShoppingCart, DollarSign, Clock, ChartLine } from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState({});

  useEffect(() => {
    apiFetch("/api/dashboard/admin/stats").then((d) => setStats(d.data || {}));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalUsers || 0}</p>
              </div>
              <Users className="w-6 h-6 text-gray-400" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Sellers</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalSellers || 0}</p>
              </div>
              <Building2 className="w-6 h-6 text-gray-400" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Pending Sellers</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pendingSellers || 0}</p>
              </div>
              <Clock className="w-6 h-6 text-gray-400" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">${stats.totalRevenue || 0}</p>
              </div>
              <DollarSign className="w-6 h-6 text-gray-400" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Listing Status Distribution</h2>
              <div className="space-y-3">
                {(stats.listingStatusDistribution || []).map((item) => (
                  <div key={item._id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">{item._id || "Unknown"}</span>
                    <span className="font-medium text-gray-900">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <Link href="/dashboard/admin/users" className="block px-4 py-3 rounded-lg border border-gray-200 text-gray-700 text-center hover:bg-gray-50 transition-colors">Manage Users</Link>
                <Link href="/dashboard/admin/sellers" className="block px-4 py-3 rounded-lg border border-gray-200 text-gray-700 text-center hover:bg-gray-50 transition-colors">Manage Sellers</Link>
                <Link href="/dashboard/admin/listings" className="block px-4 py-3 rounded-lg border border-gray-200 text-gray-700 text-center hover:bg-gray-50 transition-colors">Manage Listings</Link>
                <Link href="/dashboard/admin/categories" className="block px-4 py-3 rounded-lg border border-gray-200 text-gray-700 text-center hover:bg-gray-50 transition-colors">Manage Categories</Link>
                <Link href="/dashboard/admin/orders" className="block px-4 py-3 rounded-lg border border-gray-200 text-gray-700 text-center hover:bg-gray-50 transition-colors">Manage Orders</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
