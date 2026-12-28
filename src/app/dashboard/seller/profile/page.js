"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { User, Phone, MapPin, Mail, Building2 } from "lucide-react";

export default function SellerProfile() {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", address: "", businessName: "", businessDescription: "", profileImage: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/auth/me").then((d) => {
      setUser(d.data);
      setForm({
        name: d.data.name || "",
        phone: d.data.phone || "",
        address: d.data.address || "",
        businessName: d.data.businessName || "",
        businessDescription: d.data.businessDescription || "",
        profileImage: d.data.profileImage || "",
      });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await apiFetch("/api/users/me", {
      method: "PUT",
      body: JSON.stringify(form),
    });
    window.location.reload();
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Seller Profile</h1>
          <Link href="/dashboard/seller" className="text-sm text-green-600 hover:underline">← Back</Link>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-bold text-xl">
              {user?.name?.charAt(0) || "U"}
            </div>
            <div>
              <h2 className="font-bold text-gray-900">{user?.name}</h2>
              <p className="text-gray-500 text-sm">{user?.email}</p>
              <p className="text-xs text-green-600 font-medium mt-1">Role: Seller ({user?.sellerStatus})</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Business Name</label>
              <input
                type="text"
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Business Description</label>
              <textarea
                value={form.businessDescription}
                onChange={(e) => setForm({ ...form, businessDescription: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
              />
            </div>
            <button type="submit" className="w-full py-3 rounded-lg font-medium text-white bg-green-600 hover:bg-green-700 transition-colors">
              Save Changes
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
