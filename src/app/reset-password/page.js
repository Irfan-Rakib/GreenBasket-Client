"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, LockKeyhole, ShoppingBasket } from "lucide-react";
import { apiFetch } from "@/lib/api";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [complete, setComplete] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (password !== confirmation) {
      setError("The passwords do not match.");
      return;
    }
    if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      setError("Use at least 6 characters, including an uppercase and a lowercase letter.");
      return;
    }

    setLoading(true);
    try {
      await apiFetch("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, password }),
      });
      window.history.replaceState(null, "", "/reset-password");
      setComplete(true);
    } catch (requestError) {
      setError(requestError.data?.message || requestError.message || "This reset link could not be used.");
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
          <h1 className="text-2xl font-bold text-[#112118]">Choose a new password</h1>
          <p className="mt-2 text-sm leading-6 text-[#52645a]">
            Choose a password for your GreenBasket account.
          </p>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
            <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {complete ? (
          <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-6 text-green-900" role="status">
            <p className="flex items-center gap-2 font-semibold">
              <CheckCircle2 size={18} aria-hidden="true" />
              Your password has been changed
            </p>
            <p className="mt-2">Sign in with your new password to continue shopping.</p>
            <Link href="/login?passwordReset=1" className="mt-4 inline-flex font-semibold text-[#14532d] hover:underline">
              Go to sign in
            </Link>
          </div>
        ) : !token ? (
          <div className="rounded-xl border border-[#dce6de] bg-[#f7f9f7] p-4 text-sm leading-6 text-[#52645a]">
            <p>This reset link is missing or incomplete. Request a fresh link to continue.</p>
            <Link href="/forgot-password" className="mt-3 inline-flex font-semibold text-[#14532d] hover:underline">
              Request another link
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="reset-password" className="mb-1.5 block text-sm font-medium text-[#112118]">
                New password
              </label>
              <div className="relative">
                <LockKeyhole className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6f8277]" aria-hidden="true" />
                <input
                  id="reset-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-lg border border-[#dce6de] bg-[#f7f9f7] py-2.5 pl-10 pr-11 text-sm text-[#112118] outline-none focus:border-[#15803d] focus:bg-white focus:ring-2 focus:ring-[#15803d]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide new password" : "Show new password"}
                  aria-pressed={showPassword}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1.5 text-[#6f8277] hover:text-[#14532d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803d]"
                >
                  {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="reset-confirmation" className="mb-1.5 block text-sm font-medium text-[#112118]">
                Confirm new password
              </label>
              <div className="relative">
                <LockKeyhole className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6f8277]" aria-hidden="true" />
                <input
                  id="reset-confirmation"
                  type={showConfirmation ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                  className="w-full rounded-lg border border-[#dce6de] bg-[#f7f9f7] py-2.5 pl-10 pr-11 text-sm text-[#112118] outline-none focus:border-[#15803d] focus:bg-white focus:ring-2 focus:ring-[#15803d]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmation((visible) => !visible)}
                  aria-label={showConfirmation ? "Hide password confirmation" : "Show password confirmation"}
                  aria-pressed={showConfirmation}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1.5 text-[#6f8277] hover:text-[#14532d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803d]"
                >
                  {showConfirmation ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                </button>
              </div>
            </div>

            <p className="text-xs leading-5 text-[#6f8277]">
              At least 6 characters, with one uppercase and one lowercase letter.
            </p>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#14532d] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#166534] disabled:opacity-60"
            >
              {loading ? "Changing password..." : "Save new password"}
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

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<main className="min-h-[calc(100vh-12rem)]" aria-busy="true" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
