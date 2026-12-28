"use client";

import { useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Mail, ShoppingBasket } from "lucide-react";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus("");
    setIsError(false);
    try {
      await apiFetch("/api/contact/newsletter", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setEmail("");
      setStatus("Subscribed. You'll receive fresh shop updates.");
    } catch (err) {
      setIsError(true);
      setStatus(err.message || "Subscription failed. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#0f3d21] text-white pt-14 pb-10 border-t border-[#166534]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          <div>
            <Link href="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-lg bg-[#22c55e] flex items-center justify-center text-[#0f3d21]">
                <ShoppingBasket className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg tracking-tight">GreenBasket</span>
            </Link>
            <p className="text-[#c8e3d1] text-sm leading-relaxed max-w-xs">
              A simpler way to shop fresh groceries from independent stores in your neighborhood.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-sm mb-4 text-white">Shop GreenBasket</h3>
            <ul className="space-y-2.5 text-[#c8e3d1] text-sm">
              <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link href="/shop" className="hover:text-white transition-colors">Shop groceries</Link></li>
              <li><Link href="/stores" className="hover:text-white transition-colors">Local stores</Link></li>
              <li><Link href="/ai-assistant" className="hover:text-white transition-colors">GreenBasket Assistant</Link></li>
              <li><Link href="/become-seller" className="hover:text-white transition-colors">Manage a store</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-sm mb-4 text-white">Company</h3>
            <ul className="space-y-2.5 text-[#c8e3d1] text-sm">
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
            </ul>
            <Link href="/contact" className="mt-4 inline-flex items-center gap-2 text-xs text-[#a8cdb5] hover:text-white transition-colors">
              <Mail className="w-3.5 h-3.5" />
              Contact our team
            </Link>
          </div>

          <div>
            <h3 className="font-semibold text-sm mb-3 text-white">Stay updated</h3>
            <p className="text-[#c8e3d1] text-sm mb-4">
              Get fresh picks and seasonal grocery notes.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                required
                aria-label="Newsletter email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-[#14532d] text-white text-sm placeholder:text-[#98c1a7] border border-[#236b3e] focus:outline-none focus:ring-2 focus:ring-[#22c55e]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 bg-[#22c55e] hover:bg-[#16a34a] text-[#0f3d21] font-semibold rounded-lg text-sm transition-colors disabled:opacity-60 shrink-0"
              >
                {submitting ? "Saving..." : "Join"}
              </button>
            </form>
            {status && (
              <p className={`mt-2 text-xs ${isError ? "text-amber-300" : "text-[#bbf7d0]"}`}>
                {status}
              </p>
            )}
          </div>
        </div>

        <div className="border-t border-[#1e5c36] pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#a8cdb5]">
          <p>© {new Date().getFullYear()} GreenBasket. All rights reserved.</p>
          <p>Local groceries, delivered with care.</p>
        </div>
      </div>
    </footer>
  );
}
