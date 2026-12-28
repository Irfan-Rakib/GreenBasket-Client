"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";
import Link from "next/link";
import { Building2, Mail, Phone, FileText, Shield } from "lucide-react";

export default function BecomeSeller() {
  const [form, setForm] = useState({
    businessName: "", businessDescription: "", nidOrDocument: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [fileName, setFileName] = useState("");

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    setFileName("");
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError("Document must be 2 MB or smaller.");
      return;
    }
    setError("");
    const reader = new FileReader();
    reader.onload = () => setForm((prev) => ({ ...prev, nidOrDocument: String(reader.result) }));
    reader.readAsDataURL(file);
    setFileName(file.name);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await apiFetch("/api/seller-applications/apply", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.data?.message || "Application failed");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl mx-auto text-center">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="w-6 h-6 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Application Submitted!</h2>
          <p className="text-gray-500 mb-6">Our team will review your seller application and get back to you soon.</p>
          <Link href="/" className="text-green-600 hover:underline">Back to Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Become a Seller</h1>
        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Business Name</label>
            <input
              type="text"
              required
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Business Description</label>
            <textarea
              required
              rows={4}
              value={form.businessDescription}
              onChange={(e) => setForm({ ...form, businessDescription: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">NID / Document Upload</label>
            <input
              type="file"
              accept="image/*,.pdf"
              required
              onChange={handleFile}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
            />
            {fileName && <p className="mt-1 text-xs text-gray-500">{fileName}</p>}
          </div>
          <p className="text-sm text-gray-500">Once approved, you&apos;ll be able to create listings and sell on GreenBasket.</p>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-70 transition-colors"
          >
            {loading ? "Submitting..." : "Submit Application"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-gray-600">
          Already applied? Check your status at{" "}
          <Link href="/dashboard/user" className="font-medium text-green-600 hover:underline">Dashboard</Link>
        </p>
      </div>
    </div>
  );
}
