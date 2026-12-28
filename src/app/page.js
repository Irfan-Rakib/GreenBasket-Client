"use client";

import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { useState, useEffect } from "react";
import { ArrowRight, Star, Truck, Shield, Users, DollarSign, Category } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch("/api/listings/?status=approved&isFeatured=true&limit=6"),
      apiFetch("/api/categories/"),
    ])
      .then(([listingsRes, catsRes]) => {
        setFeatured(listingsRes.data.listings || []);
        setCategories(catsRes.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const steps = [
    { num: 1, title: "Create an account", desc: "Sign up as a buyer or seller in seconds." },
    { num: 2, title: "Browse or list a product", desc: "Find what you need or list your own items." },
    { num: 3, title: "Complete a secure transaction", desc: "Pay safely with Stripe checkout." },
    { num: 4, title: "Receive and review", desc: "Get your order and leave a review." },
  ];

  const reasons = [
    { icon: Shield, title: "Verified Sellers", desc: "Every seller is vetted and approved by our team." },
    { icon: Star, title: "Moderated Listings", desc: "All listings are reviewed before going live." },
    { icon: DollarSign, title: "Secure Payments", desc: "Stripe-powered checkout with buyer protection." },
    { icon: Users, title: "Community Reviews", desc: "Real reviews from real buyers." },
  ];

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center py-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <section className="bg-green-900 text-white py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="relative z-10 max-w-5xl mx-auto text-center">
          <h1 className="text-4xl sm:text-6xl font-bold leading-tight mb-6">
            Fresh groceries, delivered to your door
          </h1>
          <p className="text-green-200 text-lg sm:text-xl mb-8 max-w-2xl mx-auto leading-relaxed">
            Buy and sell quality groceries and household items on GreenBasket. Verified sellers, secure payments, and fast delivery.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/browse" className="px-8 py-4 bg-white text-green-900 font-bold rounded-lg text-lg hover:bg-gray-200 transition-colors">
              Explore Listings
            </Link>
            <Link href="/become-seller" className="px-8 py-4 border border-white text-white font-bold rounded-lg text-lg hover:bg-white/20 transition-colors">
              Start Selling
            </Link>
          </div>
        </div>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full opacity-10 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">Featured Listings</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.length > 0 ? (
            featured.map((item) => (
              <Link key={item._id} href={`/listing/${item._id}`} className="group block bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-xl transition-all">
                <div className="h-48 bg-gray-100 relative overflow-hidden">
                  {(item.images && item.images.length > 0) ? (
                    <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                  )}
                  <span className="absolute top-2 right-2 bg-white/90 px-2 py-1 rounded text-xs font-bold text-green-600">${item.price}</span>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-gray-900 mb-1">{item.title}</h3>
                  <p className="text-gray-500 text-sm mb-2">{item.location}</p>
                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                    <span>{item.categoryId?.name || item.categoryId || "General"}</span>
                    <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded">{item.condition}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900">${item.price}</span>
                    <span className="text-gray-400 text-xs">{item.views} views</span>
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <p className="text-center text-gray-500">No featured listings available.</p>
          )}
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Popular Categories</h2>
              <p className="text-gray-500">Browse by category</p>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link key={cat._id || cat.name} href={`/browse?category=${cat.name}`} className="flex flex-col items-center gap-2 p-3 rounded-lg bg-gray-50 hover:bg-green-50 hover:text-green-600 transition-colors text-center">
                <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-green-600 group-hover:bg-green-100 transition-colors">
                  <Category className="w-5 h-5" />
                </div>
                <span className="text-sm font-medium">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-8">
            {steps.map((step) => (
              <div key={step.num} className="flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-green-100 text-green-600 flex items-center justify-center font-bold text-lg">
                  {step.num}
                </div>
                <h3 className="font-bold text-gray-900">{step.title}</h3>
                <p className="text-gray-500 text-sm">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-green-50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Why Choose GreenBasket?</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {reasons.map((reason) => (
              <div key={reason.title} className="p-6 rounded-xl bg-white border border-gray-200 flex flex-col items-center gap-3 text-center">
                <reason.icon className="w-8 h-8 text-green-600" />
                <h3 className="font-bold text-gray-900">{reason.title}</h3>
                <p className="text-gray-500 text-sm">{reason.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
