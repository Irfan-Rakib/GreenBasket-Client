"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Shield, Store } from "lucide-react";

const statusStyles = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

export default function SellerApplicationStatus() {
  const { refreshUser } = useAuth();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    void refreshUser();
    apiFetch("/api/seller-applications/me")
      .then(({ data }) => setApplication(data || null))
      .catch((err) => setError(err.data?.message || "Your application status could not be loaded."))
      .finally(() => setLoading(false));
  }, [refreshUser]);

  if (loading) {
    return <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-[var(--gb-muted)]">Loading your application...</div>;
  }

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-[var(--gb-surface)] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--gb-forest)]">Store manager application</h1>
            <p className="mt-1 text-sm text-[var(--gb-muted)]">Follow the review status and next steps for your application.</p>
          </div>
          <Link href="/dashboard/user" className="text-sm font-semibold text-[var(--gb-leaf)] hover:underline">Back to dashboard</Link>
        </div>

        {error && <p role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        <section className="rounded-2xl border border-[var(--gb-border)] bg-white p-6 sm:p-8">
          {error && !application ? (
            <div className="py-8 text-center">
              <h2 className="text-lg font-semibold text-[var(--gb-forest)]">Application status unavailable</h2>
              <p className="mt-2 text-sm text-[var(--gb-muted)]">Reload this page to try again.</p>
            </div>
          ) : !application ? (
            <div className="py-5 text-center">
              <Shield className="mx-auto mb-4 h-10 w-10 text-[var(--gb-leaf)]" />
              <h2 className="text-xl font-semibold text-[var(--gb-forest)]">No application submitted</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--gb-muted)]">Share your store details and verification document to begin the review process.</p>
              <Link href="/become-seller" className="mt-5 inline-flex rounded-lg bg-[var(--gb-forest)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#24543b]">Apply to manage a store</Link>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--gb-border)] pb-5">
                <div>
                  <p className="text-sm text-[var(--gb-muted)]">Application for</p>
                  <h2 className="mt-1 text-xl font-semibold text-[var(--gb-forest)]">{application.businessName}</h2>
                </div>
                <span className={`rounded-full px-3 py-1 text-sm font-semibold capitalize ${statusStyles[application.status] || "bg-gray-100 text-gray-700"}`}>
                  {application.status}
                </span>
              </div>
              <p className="mt-5 text-sm leading-6 text-[var(--gb-muted)]">{application.businessDescription}</p>
              {application.reviewedAt && (
                <p className="mt-4 text-xs text-[var(--gb-muted)]">Reviewed on {new Date(application.reviewedAt).toLocaleDateString()}</p>
              )}
              {application.status === "pending" && (
                <p className="mt-5 rounded-lg bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">Your application is in the review queue. We will update your account when an administrator completes the review.</p>
              )}
              {application.status === "rejected" && (
                <div className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm leading-6 text-red-900">
                  You can submit a new application with updated information.
                  <Link href="/become-seller" className="ml-1 font-semibold underline">Apply again</Link>
                </div>
              )}
              {application.status === "approved" && (
                <div className="mt-5 rounded-lg bg-green-50 px-4 py-3 text-sm leading-6 text-green-900">
                  Your application is approved. An administrator will assign your store before you begin managing products and orders.
                </div>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={application.status === "approved" ? "/dashboard/seller" : "/dashboard/user"} className="inline-flex items-center gap-2 rounded-lg border border-[var(--gb-border)] px-4 py-2.5 text-sm font-semibold text-[var(--gb-forest)] hover:bg-[var(--gb-surface)]">
                  <Store className="h-4 w-4" />
                  {application.status === "approved" ? "Open manager dashboard" : "Open customer dashboard"}
                </Link>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
