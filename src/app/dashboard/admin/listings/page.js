"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { formatTaka } from "@/lib/currency";

export default function AdminListings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    params.append("includeAll", "true");
    if (search) params.append("search", search);
    apiFetch(`/api/admin/listings/?${params.toString()}`).then((d) => {
      setListings(d.data.listings || []);
      setLoading(false);
    }).catch((err) => {
      setError(err.data?.message || "Products could not be loaded.");
      setLoading(false);
    });
  }, [search]);

  const toggleFeatured = async (product) => {
    try {
      await apiFetch(`/api/admin/listings/${product._id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: product.status, isFeatured: !product.isFeatured }),
      });
      setListings((current) => current.map((item) =>
        item._id === product._id ? { ...item, isFeatured: !product.isFeatured } : item
      ));
      setError("");
    } catch (err) {
      setError(err.data?.message || "Product feature status could not be changed.");
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Manage products</h1>
        </div>

        <div className="mb-4">
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:max-w-md px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none text-sm"
          />
        </div>
        {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Product</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Store</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Manager</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Price</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Stock</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(listings || []).map((item) => (
                  <tr key={item._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900 font-medium">{item.title}<span className="block text-xs font-normal text-gray-500">{item.unit || "each"}</span></td>
                    <td className="px-4 py-3 text-gray-700">{item.store?.name || "Unassigned"}</td>
                    <td className="px-4 py-3 text-gray-700">{item.seller?.name || "Unknown"}</td>
                    <td className="px-4 py-3 text-gray-900 font-medium">{formatTaka(item.discountPrice || item.price)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${item.stock > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                        {item.stock || 0} {item.stock === 1 ? "unit" : "units"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleFeatured(item)}
                        className="text-xs px-3 py-1 rounded border border-green-700 text-green-800 hover:bg-green-50"
                      >
                        {item.isFeatured ? "Remove feature" : "Feature product"}
                      </button>
                    </td>
                  </tr>
                ))}
                {(listings || []).length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">No products found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
