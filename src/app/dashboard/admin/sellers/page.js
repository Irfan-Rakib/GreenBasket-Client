"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Check, RefreshCw, X } from "lucide-react";

const statusStyles = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

export default function AdminSellers() {
  const [apps, setApps] = useState([]);
  const [filter, setFilter] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadApplications = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await apiFetch("/api/admin/applications");
      setApps(response.data.applications || []);
    } catch (err) {
      setError(err.data?.message || "Manager applications could not be loaded.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    apiFetch("/api/admin/applications")
      .then((response) => setApps(response.data.applications || []))
      .catch((err) => setError(err.data?.message || "Manager applications could not be loaded."))
      .finally(() => setLoading(false));
  }, []);

  const visibleApps = useMemo(
    () => filter === "all" ? apps : apps.filter((application) => application.status === filter),
    [apps, filter]
  );

  const reviewApp = async (id, status) => {
    setProcessingId(id);
    setError("");
    setNotice("");
    try {
      const response = await apiFetch(`/api/admin/applications/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      const updated = response.data?.application || response.data;
      setApps((current) => current.map((application) => application._id === id
        ? { ...application, status: updated?.status || status, reviewedAt: updated?.reviewedAt || new Date().toISOString() }
        : application));
      setNotice(`Application ${status}.`);
    } catch (err) {
      setError(err.data?.message || `The application could not be ${status}.`);
    } finally {
      setProcessingId("");
    }
  };

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-[var(--gb-surface)] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--gb-forest)]">Store manager applications</h1>
            <p className="mt-1 text-sm text-[var(--gb-muted)]">Review business details before approving store access.</p>
          </div>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => void loadApplications()} disabled={loading} className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--gb-leaf)] hover:underline disabled:opacity-50">
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <Link href="/dashboard/admin" className="text-sm font-semibold text-[var(--gb-leaf)] hover:underline">Back to dashboard</Link>
          </div>
        </div>

        {error && <p role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        {notice && <p role="status" className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{notice}</p>}

        <section className="overflow-hidden rounded-2xl border border-[var(--gb-border)] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--gb-border)] px-5 py-4">
            <div>
              <h2 className="font-semibold text-[var(--gb-forest)]">Applications</h2>
              <p className="mt-0.5 text-xs text-[var(--gb-muted)]">{apps.filter((application) => application.status === "pending").length} awaiting review</p>
            </div>
            <label className="flex items-center gap-2 text-sm text-[var(--gb-muted)]">
              Status
              <select value={filter} onChange={(event) => setFilter(event.target.value)} className="rounded-lg border border-[var(--gb-border)] bg-white px-3 py-2 text-sm text-[var(--gb-ink)]">
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="all">All applications</option>
              </select>
            </label>
          </div>

          {loading ? (
            <div className="px-5 py-12 text-center text-sm text-[var(--gb-muted)]">Loading applications...</div>
          ) : error && apps.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-[var(--gb-muted)]">Unable to load the review queue. Use Refresh to try again.</div>
          ) : visibleApps.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="font-medium text-[var(--gb-forest)]">No {filter === "all" ? "" : `${filter} `}applications</p>
              <p className="mt-1 text-sm text-[var(--gb-muted)]">New store manager applications will appear here.</p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--gb-border)]">
              {visibleApps.map((application) => (
                <article key={application._id} className="grid gap-5 px-5 py-5 lg:grid-cols-[1fr_1.3fr_auto] lg:items-start">
                  <div>
                    <p className="font-semibold text-[var(--gb-forest)]">{application.user?.name || "Unknown user"}</p>
                    <p className="mt-1 text-sm text-[var(--gb-muted)]">{application.user?.email || "No email"}</p>
                    <p className="mt-3 text-xs text-[var(--gb-muted)]">Applied {application.createdAt ? new Date(application.createdAt).toLocaleDateString() : "date unavailable"}</p>
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-[var(--gb-ink)]">{application.businessName}</h3>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusStyles[application.status] || "bg-gray-100 text-gray-700"}`}>
                        {application.status}
                      </span>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[var(--gb-muted)]">{application.businessDescription}</p>
                    {application.nidOrDocument && (
                      <a href={application.nidOrDocument} target="_blank" rel="noreferrer" className="mt-3 inline-flex text-sm font-semibold text-[var(--gb-leaf)] hover:underline">
                        View verification document
                      </a>
                    )}
                  </div>
                  {application.status === "pending" ? (
                    <div className="flex gap-2 lg:justify-end">
                      <button type="button" onClick={() => void reviewApp(application._id, "approved")} disabled={Boolean(processingId)} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--gb-forest)] px-3 py-2 text-sm font-semibold text-white hover:bg-[#24543b] disabled:cursor-not-allowed disabled:opacity-50">
                        <Check className="h-4 w-4" />
                        {processingId === application._id ? "Saving..." : "Approve"}
                      </button>
                      <button type="button" onClick={() => void reviewApp(application._id, "rejected")} disabled={Boolean(processingId)} className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50">
                        <X className="h-4 w-4" />
                        Reject
                      </button>
                    </div>
                  ) : (
                    <p className="text-sm text-[var(--gb-muted)] lg:text-right">
                      {application.reviewedAt ? `Reviewed ${new Date(application.reviewedAt).toLocaleDateString()}` : "Reviewed"}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
