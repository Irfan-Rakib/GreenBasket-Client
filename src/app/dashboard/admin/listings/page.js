"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import Link from "next/link";
import { List, Shield, Edit2, Trash2 } from "lucide-react";

export default function AdminListings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    params.append("includeAll", "true");
    if (statusFilter) params.append("status", statusFilter);
    if (search) params.append("search", search);
    apiFetch(`/api/admin/listings/?${params.toString()}`).then((d) => {
      setListings(d.data.listings || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [statusFilter, search]);

  const updateStatus = async (id, status, isFeatured) => {
    await apiFetch(`/api/admin/listings/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status, isFeatured }),
    });
    window.location.reload();
  };

  const statusColor = {
    pending: "bg-yellow-100 text-yellow-700",
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
    sold: "bg-gray-100 text-gray-700",
    active: "bg-green-100 text-green-700",
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Manage Listings</h1>
          <Link href="/dashboard/admin" className="text-sm text-green-600 hover:underline">← Back</Link>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <input
            type="text"
            placeholder="Search listings..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none text-sm"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="sold">Sold</option>
            <option value="active">Active</option>
          </select>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Title</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Price</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Status</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Featured</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(listings || []).map((item) => (
                  <tr key={item._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900 font-medium">{item.title}</td>
                    <td className="px-4 py-3 text-gray-900 font-medium">${item.price}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${statusColor[item.status] || "bg-gray-100 text-gray-700"}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${item.isFeatured ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>
                        {item.isFeatured ? "Yes" : "No"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={item.status}
                        onChange={(e) => updateStatus(item._id, e.target.value, item.isFeatured)}
                        className="text-xs px-2 py-1 border border-gray-300 rounded"
                      >
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                        <option value="sold">Sold</option>
                        <option value="active">Active</option>
                      </select>
                    </td>
                  </tr>
                ))}
                {(listings || []).length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">No listings found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
