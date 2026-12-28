"use client";

import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { useState, useEffect } from "react";
import { ArrowRight } from "lucide-react";

export default function Categories() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    apiFetch("/api/categories/").then((d) => setCategories(d.data || []));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Categories</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {categories.map((cat) => (
          <Link
            key={cat._id || cat.name}
            href={`/browse?category=${cat.name}`}
            className="group block bg-white p-6 rounded-xl border border-gray-200 hover:border-green-400 hover:shadow-xl transition-all text-center"
          >
            <div className="w-16 h-16 rounded-xl bg-green-100 flex items-center justify-center mx-auto mb-4 group-hover:bg-green-200 transition-colors">
              <ArrowRight className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="font-bold text-gray-900">{cat.name}</h3>
            <p className="text-gray-500 text-sm mt-2">{cat.description || "Browse items in this category"}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
