"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { MapPin, Store } from "lucide-react";

export default function StoreProfilePage() {
  const [store, setStore] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", phone: "", address: "", city: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch("/api/stores/mine")
      .then((response) => {
        if (!active) return;
        setStore(response.data);
        if (response.data) {
          setForm({
            name: response.data.name || "",
            description: response.data.description || "",
            phone: response.data.phone || "",
            address: response.data.address || "",
            city: response.data.city || "",
          });
        }
      })
      .catch((err) => {
        if (active) setError(err.data?.message || "Store profile couldn't be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await apiFetch(`/api/stores/${store._id}`, {
        method: "PATCH",
        body: JSON.stringify(form),
      });
      setStore(response.data);
      setNotice("Your store profile has been updated.");
    } catch (err) {
      setError(err.data?.message || "Store profile couldn't be updated.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-[var(--gb-surface)] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <Link href="/dashboard/seller" className="text-sm font-semibold text-[var(--gb-leaf)]">Store dashboard</Link>
        <div className="mb-6 mt-3 flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#e7efdc] text-[var(--gb-forest)]"><Store size={23} /></span>
          <div>
            <h1 className="text-3xl font-bold text-[var(--gb-forest)]">Store profile</h1>
            <p className="text-sm text-[var(--gb-muted)]">Keep your neighborhood details up to date.</p>
          </div>
        </div>
        {error && <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
        {notice && <p className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800" role="status">{notice}</p>}
        {loading ? <p className="py-12 text-center text-[var(--gb-muted)]">Loading store profile…</p> : !store ? (
          <div className="rounded-xl border border-[var(--gb-border)] bg-white p-7">
            <h2 className="text-lg font-bold text-[var(--gb-forest)]">No store assigned yet</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--gb-muted)]">Your account is approved, but an administrator still needs to assign your store. Contact the team if you’re waiting on setup.</p>
            <Link href="/contact" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--gb-leaf)]"><MapPin size={16} /> Contact support</Link>
          </div>
        ) : (
          <form onSubmit={save} className="grid gap-4 rounded-xl border border-[var(--gb-border)] bg-white p-6">
            {["name", "description", "phone", "address", "city"].map((field) => (
              <label key={field} className="grid gap-1.5 text-sm font-medium capitalize text-slate-700">
                {field === "name" ? "Store name" : field}
                {field === "description" ? (
                  <textarea rows={4} value={form[field]} onChange={(event) => setForm({ ...form, [field]: event.target.value })} className="rounded-md border border-slate-200 px-3 py-2" />
                ) : (
                  <input required value={form[field]} onChange={(event) => setForm({ ...form, [field]: event.target.value })} className="rounded-md border border-slate-200 px-3 py-2" />
                )}
              </label>
            ))}
            <button type="submit" disabled={saving || !store.isActive} className="rounded-md bg-[var(--gb-forest)] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">
              {store.isActive ? (saving ? "Saving…" : "Save store profile") : "Store is paused by admin"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
