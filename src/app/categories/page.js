"use client";

import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { useState, useEffect } from "react";
import { Layers } from "lucide-react";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch("/api/categories/")
      .then((d) => {
        if (!active) return;
        setCategories(Array.isArray(d.data) ? d.data : []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.data?.message || "Could not load categories.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#112118]">Categories</h1>
        <p className="text-sm text-[#52645a] mt-1">
          Explore the grocery aisles available from neighborhood stores.
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-36 rounded-xl bg-white border border-[#dce6de] animate-pulse" />
          ))}
        </div>
      ) : categories.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {categories.map((cat) => (
            <Link
              key={cat._id || cat.name}
              href={`/shop?categoryId=${cat._id}`}
              className="group bg-white p-6 rounded-xl border border-[#dce6de] hover:border-[#15803d] transition-colors flex flex-col"
            >
              <div className="w-11 h-11 rounded-lg bg-[#ebf5ee] text-[#14532d] flex items-center justify-center mb-4">
                <Layers className="w-5 h-5" />
              </div>
              <h2 className="font-semibold text-[#112118] group-hover:text-[#14532d] transition-colors">
                {cat.name}
              </h2>
              <p className="text-[#52645a] text-sm mt-1.5 line-clamp-2 flex-1">
              {cat.description || "Browse grocery products in this category."}
              </p>
            </Link>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#dce6de] p-12 text-center">
          <p className="text-sm text-[#52645a]">No categories are available right now.</p>
        </div>
      )}
    </div>
  );
}
