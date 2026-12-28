"use client";

import { useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus("");
    try {
      await apiFetch("/api/contact/newsletter", { method: "POST", body: JSON.stringify({ email }) });
      setEmail("");
      setStatus("Subscribed successfully.");
    } catch (err) {
      setStatus(err.message || "Subscription failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-green-900 text-white pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-green-500 flex items-center justify-center text-white font-bold">
                G
              </div>
              <span className="font-bold text-xl tracking-tight">GreenBasket</span>
            </div>
            <p className="text-green-200 text-sm leading-relaxed">
              Smart grocery marketplace connecting buyers and sellers. Quality products, secure payments, verified sellers.
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-green-200 text-sm">
              <li><Link href="/" className="hover:text-white">Home</Link></li>
              <li><Link href="/browse" className="hover:text-white">Browse Listings</Link></li>
              <li><Link href="/categories" className="hover:text-white">Categories</Link></li>
              <li><Link href="/about" className="hover:text-white">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Learn More</h4>
            <ul className="space-y-2 text-green-200 text-sm">
              <li><Link href="/about" className="hover:text-white">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact Us</Link></li>
              <li><Link href="/terms" className="hover:text-white">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Newsletter</h4>
            <p className="text-green-200 text-sm mb-4">Subscribe for updates and offers.</p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 px-3 py-2 rounded-lg bg-green-800 text-white border border-green-700 focus:outline-none focus:ring-2 focus:ring-green-400"
              />
              <button type="submit" disabled={submitting} className="px-4 py-2 bg-green-500 hover:bg-green-400 rounded-lg text-sm font-medium transition-colors disabled:opacity-70">
                {submitting ? "Subscribing..." : "Subscribe"}
              </button>
            </form>
            {status && <p className="mt-2 text-sm text-green-200">{status}</p>}
            <div className="mt-4 flex gap-4">
              <a href="https://twitter.com" target="_blank" rel="noreferrer" className="text-green-300 hover:text-white"><span className="sr-only">X</span>X</a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" className="text-green-300 hover:text-white"><span className="sr-only">Facebook</span>f</a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="text-green-300 hover:text-white"><span className="sr-only">Instagram</span>⌘</a>
            </div>
          </div>
        </div>
        <div className="border-t border-green-800 pt-8">
          <p className="text-green-300 text-sm text-center">
            © 2026 GreenBasket Marketplace. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}