"use client";

import { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { Search, Filter, SquareArrowDown, ArrowRight, MapPin, Tag } from "lucide-react";
import { motion } from "framer-motion";

function BrowseContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("search") || "";
  const category = searchParams.get("categoryId") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const condition = searchParams.get("condition") || "";
  const location = searchParams.get("location") || "";
  const sort = searchParams.get("sort") || "newest";
  const page = Number(searchParams.get("page")) || 1;
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const updateFilters = (updates) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value === "" || value === undefined || value === null) params.delete(key);
      else params.set(key, value);
    });
    if (Object.keys(updates).some((key) => key !== "page")) params.set("page", "1");
    const qs = params.toString();
    router.push(qs ? `/browse?${qs}` : "/browse");
  };

  useEffect(() => {
    apiFetch("/api/categories/").then((d) => setCategories(d.data || []));
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const params = new URLSearchParams();
        if (query) params.append("search", query);
        if (category) params.append("categoryId", category);
        if (minPrice) params.append("minPrice", minPrice);
        if (maxPrice) params.append("maxPrice", maxPrice);
        if (condition) params.append("condition", condition);
        if (location) params.append("location", location);
        params.append("sort", sort);
        params.append("page", String(page));
        params.append("limit", "20");

        const data = await apiFetch(`/api/listings/?${params.toString()}`);
        if (cancelled) return;
        setListings(data.data.listings || []);
        setTotal(data.data.total || 0);
        setTotalPages(data.data.totalPages || 1);
      } catch (err) {
        if (!cancelled) console.error(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [query, category, minPrice, maxPrice, condition, location, sort, page]);

  const conditions = ["new", "like-new", "used", "refurbished"];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-6">
          <aside className="lg:w-72 flex-shrink-0 space-y-6">
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Search className="w-4 h-4 text-gray-500" />
                <h2 className="font-bold text-gray-900">Search</h2>
              </div>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={query}
                  onChange={(e) => updateFilters({ search: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-sm"
                />
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Filter className="w-4 h-4 text-gray-500" />
                <h2 className="font-bold text-gray-900">Filters</h2>
              </div>
              <div className="space-y-3">
                <label className="text-sm font-medium text-gray-700">Category</label>
                <select
                  value={category}
                  onChange={(e) => updateFilters({ categoryId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-sm bg-white"
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => (
                    <option key={c._id || c.name} value={c._id || c.name}>{c.name}</option>
                  ))}
                </select>

                <label className="text-sm font-medium text-gray-700">Condition</label>
                <select
                  value={condition}
                  onChange={(e) => updateFilters({ condition: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-sm bg-white"
                >
                  <option value="">Any Condition</option>
                  {conditions.map((c) => (
                    <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                  ))}
                </select>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-500 block mb-1">Min Price</label>
                    <input
                      type="number"
                      value={minPrice}
                      onChange={(e) => updateFilters({ minPrice: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-sm bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 block mb-1">Max Price</label>
                    <input
                      type="number"
                      value={maxPrice}
                      onChange={(e) => updateFilters({ maxPrice: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-sm bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => updateFilters({ location: e.target.value })}
                    placeholder="City or area"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-sm bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <SquareArrowDown className="w-4 h-4 text-gray-500" />
                <h2 className="font-bold text-gray-900">Sort By</h2>
              </div>
              <select
                value={sort}
                onChange={(e) => updateFilters({ sort: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-sm bg-white"
              >
                <option value="newest">Newest First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="views">Most Popular</option>
              </select>
            </div>
          </aside>

          <div className="flex-1">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {total} {total === 1 ? "Listing" : "Listings"}
                </h1>
                {query && <p className="text-gray-500 text-sm">Results for &quot;{query}&quot;</p>}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">Showing {((page - 1) * 20) + 1}-{Math.min(page * 20, total)} of {total}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-xl border border-gray-200 p-4 animate-pulse">
                    <div className="h-48 bg-gray-200 rounded-lg mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))
              ) : listings.length > 0 ? (
                listings.map((item) => (
                  <motion.div
                    key={item._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-xl transition-all group"
                  >
                    <div className="h-48 bg-gray-100 relative overflow-hidden">
                      {(item.images && item.images.length > 0) ? (
                        <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                      )}
                      <span className="absolute top-2 right-2 bg-white/90 px-2 py-1 rounded text-xs font-bold text-green-600">${item.price}</span>
                    </div>
                    <div className="p-4">
                      <Link href={`/listing/${item._id}`} className="group">
                        <h3 className="font-bold text-gray-900 mb-1 group-hover:text-green-600 transition-colors">{item.title}</h3>
                      </Link>
                      <p className="text-gray-500 text-sm mb-2">{item.location}</p>
                      <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                        <span>{item.category?.name || "General"}</span>
                        <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded">{item.condition}</span>
                        <MapPin className="w-3 h-3" />
                        <span>{item.location}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-gray-900">${item.price}</span>
                        <span className="text-gray-400 text-xs">{item.views} views</span>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="col-span-3 text-center py-16">
                  <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4 text-gray-400">
                    <Search className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">No listings found</h3>
                  <p className="text-gray-500 text-sm">Try adjusting your search or filters.</p>
                </div>
              )}
            </div>

            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-between">
                <button
                  onClick={() => updateFilters({ page: String(page - 1) })}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
                >
                  Previous
                </button>
                <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
                <button
                  onClick={() => updateFilters({ page: String(page + 1) })}
                  disabled={page >= totalPages}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Browse() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>}>
      <BrowseContent />
    </Suspense>
  );
}
