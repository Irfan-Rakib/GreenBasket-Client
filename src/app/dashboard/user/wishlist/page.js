"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Star, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { formatTaka } from "@/lib/currency";

export default function UserWishlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/wishlist/").then((d) => {
      setItems(d.data || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const removeFromWishlist = async (listingId) => {
    await apiFetch(`/api/wishlist/${listingId}`, { method: "DELETE" });
    setItems(items.filter((i) => i._id !== listingId));
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">My Wishlist</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {(items || []).length > 0 ? (
            items.map((item) => (
              <div key={item._id} className="bg-white rounded-xl border border-gray-200 overflow-hidden group hover:shadow-xl transition-all">
                <div className="h-48 bg-gray-100 relative overflow-hidden">
                  {(item.images && item.images.length > 0) ? (
                    <Image
                      src={item.images[0]}
                      alt={item.title}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                  )}
                  <button onClick={() => removeFromWishlist(item._id)} className="absolute top-2 right-2 bg-white/90 p-2 rounded-full hover:bg-green-600 hover:text-white transition-colors">
                    <Trash2 className="w-5 h-5 text-gray-500" />
                  </button>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-gray-900 mb-1">{item.title}</h3>
                  <p className="text-gray-500 text-sm mb-2">{item.location}</p>
                  <span className="font-bold text-gray-900">{formatTaka(item.price)}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-3 text-center py-16">
              <Star className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">Your wishlist is empty</h3>
              <p className="text-gray-500">Save items you love by clicking the star on any listing.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
