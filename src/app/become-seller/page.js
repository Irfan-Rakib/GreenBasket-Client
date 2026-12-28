"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";
import Link from "next/link";
import { ShieldCheck, AlertCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function BecomeSeller() {
  const { updateUser } = useAuth();
  const [form, setForm] = useState({
    businessName: "",
    businessDescription: "",
    nidOrDocument: "",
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
    reader.onload = () =>
      setForm((prev) => ({ ...prev, nidOrDocument: String(reader.result) }));
    reader.readAsDataURL(file);
    setFileName(file.name);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.nidOrDocument) {
      setError("Please upload your NID or verification document.");
      return;
    }
    setLoading(true);
    try {
      await apiFetch("/api/seller-applications/apply", {
        method: "POST",
        body: JSON.stringify(form),
      });
      updateUser({ role: "user", sellerStatus: "pending" });
      setSubmitted(true);
    } catch (err) {
      setError(
        err.status === 401
          ? "Please sign in before submitting your store manager application."
          : err.data?.message || "Application submission failed."
      );
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center">
        <div className="bg-white rounded-2xl border border-[#dce6de] p-10">
          <div className="w-12 h-12 bg-[#ebf5ee] rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-6 h-6 text-[#14532d]" />
          </div>
          <h1 className="text-2xl font-bold text-[#112118] mb-2">Application submitted</h1>
          <p className="text-sm text-[#52645a] mb-6">
            An administrator will review your application and approve your store manager account.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/dashboard/user"
              className="px-5 py-2.5 bg-[#14532d] text-white rounded-lg text-sm font-semibold hover:bg-[#166534]"
            >
              View dashboard
            </Link>
            <Link
              href="/browse"
              className="px-5 py-2.5 border border-[#dce6de] text-[#112118] rounded-lg text-sm font-medium hover:bg-[#f7f9f7]"
            >
              Shop groceries
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#112118]">Apply to manage a local store</h1>
        <p className="text-sm text-[#52645a] mt-1">
          Submit your business information for admin verification. Once approved and assigned to a store, you can manage its products and orders.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-2xl border border-[#dce6de] space-y-5"
      >
        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label htmlFor="seller-business" className="block text-sm font-medium text-[#112118] mb-1.5">
            Business name
          </label>
          <input
            id="seller-business"
            type="text"
            required
            maxLength={160}
            placeholder="e.g., Green Corner Store"
            value={form.businessName}
            onChange={(e) => setForm({ ...form, businessName: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-[#f7f9f7] border border-[#dce6de] rounded-lg text-sm text-[#112118] placeholder:text-[#6f8277] focus:bg-white focus:border-[#15803d] focus:ring-2 focus:ring-[#15803d]/15 outline-none"
          />
        </div>

        <div>
          <label htmlFor="seller-desc" className="block text-sm font-medium text-[#112118] mb-1.5">
            Business description
          </label>
          <textarea
            id="seller-desc"
            required
            rows={4}
            maxLength={2000}
            placeholder="Describe your grocery store and what it brings to the neighborhood."
            value={form.businessDescription}
            onChange={(e) => setForm({ ...form, businessDescription: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-[#f7f9f7] border border-[#dce6de] rounded-lg text-sm text-[#112118] placeholder:text-[#6f8277] focus:bg-white focus:border-[#15803d] focus:ring-2 focus:ring-[#15803d]/15 outline-none"
          />
        </div>

        <div>
          <label htmlFor="seller-doc" className="block text-sm font-medium text-[#112118] mb-1.5">
            NID / verification document
          </label>
          <input
            id="seller-doc"
            type="file"
            accept="image/*,.pdf"
            required
            onChange={handleFile}
            className="w-full px-3.5 py-2.5 bg-[#f7f9f7] border border-[#dce6de] rounded-lg text-sm text-[#112118] focus:bg-white focus:border-[#15803d] outline-none"
          />
          <p className="mt-1 text-xs text-[#6f8277]">
            {fileName ? `Selected: ${fileName}` : "Accepted formats: image or PDF (max 2 MB)."}
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-lg font-semibold text-sm text-white bg-[#14532d] hover:bg-[#166534] disabled:opacity-60 transition-colors"
        >
          {loading ? "Submitting..." : "Submit application"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#52645a]">
        Already applied? Check your status in your{" "}
        <Link href="/dashboard/user" className="font-semibold text-[#14532d] hover:underline">
          dashboard
        </Link>
        .
      </p>
    </div>
  );
}
