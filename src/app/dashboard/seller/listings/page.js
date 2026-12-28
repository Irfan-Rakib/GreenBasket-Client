"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import Link from "next/link";
import { Plus, List, ShoppingCart, Trash2, Edit2, Clock } from "lucide-react";

export default function SellerListings() {
  const [listings, setListings] = useState([]);
  const [sales, setSales] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/listings/my").then((d) => {
      setListings(d.data.listings || []);
      setLoading(false);
    }).catch(() => setLoading(false));
    apiFetch("/api/orders/seller").then((d) => {
      const counts = {};
      (d.data.orders || []).forEach((o) => {
        const key = o.listingId?._id || o.listingId;
        counts[key] = (counts[key] || 0) + 1;
      });
      setSales(counts);
    }).catch(() => {});
  }, []);

  const statusColor = {
    pending: "bg-yellow-100 text-yellow-700",
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
    sold: "bg-gray-100 text-gray-700",
    active: "bg-green-100 text-green-700",
  };

  const deleteListing = async (id) => {
    if (!confirm("Are you sure you want to delete this listing?")) return;
    await apiFetch(`/api/listings/${id}`, { method: "DELETE" });
    setListings(listings.filter((l) => l._id !== id));
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">My Listings</h1>
          <Link href="/dashboard/seller/listings/create" className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700">
            <Plus className="w-4 h-4" /> Create Listing
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Image</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Title</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Price</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Status</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Views</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Sales</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(listings || []).map((item) => (
                  <tr key={item._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                        {(item.images && item.images.length > 0) ? (
                          <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover rounded-lg" />
                        ) : (
                          <span className="text-gray-400 text-xs">No Image</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-900 font-medium">{item.title}</td>
                    <td className="px-4 py-3 text-gray-900 font-medium">${item.price}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${statusColor[item.status] || "bg-gray-100 text-gray-700"}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{item.views}</td>
                    <td className="px-4 py-3 text-gray-500">{sales[item._id] || 0}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Link href={`/dashboard/seller/listings/${item._id}/edit`} className="text-green-600 hover:underline text-sm">Edit</Link>
                        <button onClick={() => deleteListing(item._id)} className="text-red-600 hover:underline text-sm">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {(listings || []).length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">No listings yet. Create your first listing!</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
