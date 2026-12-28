"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, CheckCircle2, Mail, ShoppingBasket } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await apiFetch("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email: email.trim() }),
      });
      setSent(true);
    } catch (requestError) {
      setError(
        requestError.status === 503
          ? "Password recovery is temporarily unavailable. Please try again later."
          : requestError.data?.message || requestError.message || "The reset email could not be requested."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-12rem)] flex items-center justify-center px-4 py-14">
      <section className="w-full max-w-md rounded-2xl border border-[#dce6de] bg-white p-7 sm:p-9">
        <div className="mb-7">
          <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#14532d] text-white">
            <ShoppingBasket size={21} aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-[#112118]">Forgot your password?</h1>
          <p className="mt-2 text-sm leading-6 text-[#52645a]">
            Enter the email address on your GreenBasket account. We’ll send a link to set a new password.
          </p>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
            <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {sent ? (
          <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-6 text-green-900" role="status">
            <p className="flex items-center gap-2 font-semibold">
              <CheckCircle2 size={18} aria-hidden="true" />
              Check your inbox
            </p>
            <p className="mt-2">
              If an account matches this email, a password reset link will be sent shortly. The link expires in 30 minutes.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="forgot-email" className="mb-1.5 block text-sm font-medium text-[#112118]">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6f8277]" aria-hidden="true" />
                <input
                  id="forgot-email"
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full rounded-lg border border-[#dce6de] bg-[#f7f9f7] py-2.5 pl-10 pr-3 text-sm text-[#112118] placeholder:text-[#6f8277] outline-none focus:border-[#15803d] focus:bg-white focus:ring-2 focus:ring-[#15803d]/15"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#14532d] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#166534] disabled:opacity-60"
            >
              {loading ? "Sending link..." : "Send reset link"}
            </button>
          </form>
        )}

        <Link href="/login" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#14532d] hover:underline">
          <ArrowLeft size={15} aria-hidden="true" />
          Back to sign in
        </Link>
      </section>
    </main>
  );
}
