"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import Link from "next/link";
import { Plus } from "lucide-react";
import Image from "next/image";
import { formatTaka } from "@/lib/currency";

export default function SellerListings() {
  const [listings, setListings] = useState([]);
  const [sales, setSales] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [deletingId, setDeletingId] = useState("");

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const created = params.get("created") === "1";
    const updated = params.get("updated") === "1";
    if (created || updated) {
      window.history.replaceState(null, "", window.location.pathname);
    }
    apiFetch("/api/listings/my")
      .then((d) => {
        if (active) {
          setListings(d.data.listings || []);
          if (created) setNotice("Product added to your store.");
          else if (updated) setNotice("Product changes saved.");
        }
      })
      .catch((err) => {
        if (active) setError(err.data?.message || "Your products could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    apiFetch("/api/orders/seller").then((d) => {
      if (!active) return;
      const totals = {};
      (d.data.orders || []).forEach((o) => {
        (o.items || []).forEach((item) => {
          const key = item.productId?.toString() || item.productId;
          totals[key] = (totals[key] || 0) + item.quantity;
        });
      });
      setSales(totals);
    }).catch((err) => {
      if (active) setError(err.data?.message || "Order totals could not be loaded.");
    });
    return () => { active = false; };
  }, []);

  const deleteListing = async (id) => {
    if (!confirm("Remove this product from your store?")) return;
    setDeletingId(id);
    setError("");
    setNotice("");
    try {
      await apiFetch(`/api/listings/${id}`, { method: "DELETE" });
      setListings((current) => current.filter((listing) => listing._id !== id));
      setNotice("Product removed from your store.");
    } catch (err) {
      setError(err.data?.message || "The product could not be removed.");
    } finally {
      setDeletingId("");
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Store products</h1>
          <Link href="/dashboard/seller/listings/create" className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700">
            <Plus className="w-4 h-4" /> Add product
          </Link>
        </div>
        {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        {notice && <p role="status" className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{notice}</p>}

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Image</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Product</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Price</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Stock</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Product views</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Units ordered</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(listings || []).map((item) => (
                  <tr key={item._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center relative overflow-hidden">
                        {(item.images && item.images.length > 0) ? (
                          <Image
                            src={item.images[0]}
                            alt={item.title}
                            fill
                            unoptimized
                            sizes="48px"
                            className="object-cover rounded-lg"
                          />
                        ) : (
                          <span className="text-gray-400 text-xs">No Image</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-900 font-medium">{item.title}<span className="block text-xs font-normal text-gray-500">{item.unit || "each"}</span></td>
                    <td className="px-4 py-3 text-gray-900 font-medium">{formatTaka(item.discountPrice || item.price)}<span className="block text-xs font-normal text-gray-500">{item.discountPrice ? `Regular ${formatTaka(item.price)}` : "Per unit"}</span></td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${item.stock > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                        {item.stock} {item.stock > 0 ? "available" : "out of stock"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{item.views}</td>
                    <td className="px-4 py-3 text-gray-500">{sales[item._id] || 0}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Link href={`/dashboard/seller/listings/${item._id}/edit`} className="text-green-600 hover:underline text-sm">Edit</Link>
                        <button disabled={deletingId === item._id} onClick={() => deleteListing(item._id)} className="text-red-600 hover:underline text-sm disabled:opacity-50">{deletingId === item._id ? "Removing…" : "Delete"}</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {(listings || []).length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">Your shelves are empty. Add the first product for your store.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
