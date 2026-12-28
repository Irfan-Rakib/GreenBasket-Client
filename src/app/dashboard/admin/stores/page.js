"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Plus, Store, MapPin } from "lucide-react";

const emptyForm = { name: "", description: "", phone: "", address: "", city: "", managerId: "" };

export default function AdminStoresPage() {
  const [stores, setStores] = useState([]);
  const [managers, setManagers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchStoreData = useCallback(async () => {
    const [storeResponse, managerResponse] = await Promise.all([
      apiFetch("/api/stores/all"),
      apiFetch("/api/stores/managers/available"),
    ]);
    return {
      stores: storeResponse.data || [],
      managers: managerResponse.data || [],
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetchStoreData()
      .then(({ stores: nextStores, managers: nextManagers }) => {
        if (!active) return;
        setStores(nextStores);
        setManagers(nextManagers);
        setError("");
      })
      .catch((err) => {
        if (active) setError(err.data?.message || "Store administration couldn't be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [fetchStoreData]);

  const reloadStoreData = async () => {
    setLoading(true);
    setError("");
    try {
      const { stores: nextStores, managers: nextManagers } = await fetchStoreData();
      setStores(nextStores);
      setManagers(nextManagers);
    } catch (err) {
      setError(err.data?.message || "Store administration couldn't be loaded.");
    } finally {
      setLoading(false);
    }
  };

  const createStore = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await apiFetch("/api/stores", { method: "POST", body: JSON.stringify(form) });
      setForm(emptyForm);
      setNotice("Store created and assigned to its manager.");
      await reloadStoreData();
    } catch (err) {
      setError(err.data?.message || "The store couldn't be created.");
    } finally {
      setSaving(false);
    }
  };

  const toggleStore = async (store) => {
    setError("");
    setNotice("");
    try {
      await apiFetch(`/api/stores/${store._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !store.isActive }),
      });
      setNotice(`${store.name} is ${store.isActive ? "paused" : "active"}.`);
      await reloadStoreData();
    } catch (err) {
      setError(err.data?.message || "Store status couldn't be changed.");
    }
  };

  return (
    <main className="min-h-screen bg-[var(--gb-surface)] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-7 flex items-start justify-between gap-4">
          <div>
            <Link href="/dashboard/admin" className="text-sm font-semibold text-[var(--gb-leaf)]">Admin dashboard</Link>
            <h1 className="mt-2 text-3xl font-bold text-[var(--gb-forest)]">Neighborhood stores</h1>
            <p className="mt-1 text-sm text-[var(--gb-muted)]">Assign approved managers and control which stores can take orders.</p>
          </div>
          <Store className="mt-5 h-7 w-7 text-[var(--gb-leaf)]" />
        </div>

        {error && <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
        {notice && <p className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800" role="status">{notice}</p>}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_1.15fr]">
          <form onSubmit={createStore} className="h-fit rounded-xl border border-[var(--gb-border)] bg-white p-5">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[var(--gb-forest)]"><Plus size={19} /> Add a store</h2>
            <div className="grid gap-3">
              <label className="grid gap-1 text-sm font-medium text-slate-700">Store name
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-md border border-slate-200 px-3 py-2" />
              </label>
              <label className="grid gap-1 text-sm font-medium text-slate-700">Description
                <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-md border border-slate-200 px-3 py-2" />
              </label>
              <label className="grid gap-1 text-sm font-medium text-slate-700">Approved manager
                <select required value={form.managerId} onChange={(e) => setForm({ ...form, managerId: e.target.value })} className="rounded-md border border-slate-200 bg-white px-3 py-2">
                  <option value="">Choose a manager</option>
                  {managers.map((manager) => <option key={manager._id} value={manager._id}>{manager.name} · {manager.email}</option>)}
                </select>
              </label>
              <label className="grid gap-1 text-sm font-medium text-slate-700">Phone
                <input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-md border border-slate-200 px-3 py-2" />
              </label>
              <label className="grid gap-1 text-sm font-medium text-slate-700">Street address
                <input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="rounded-md border border-slate-200 px-3 py-2" />
              </label>
              <label className="grid gap-1 text-sm font-medium text-slate-700">City
                <input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="rounded-md border border-slate-200 px-3 py-2" />
              </label>
              <button type="submit" disabled={saving || managers.length === 0} className="mt-1 rounded-md bg-[var(--gb-forest)] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">
                {saving ? "Creating…" : managers.length ? "Create store" : "No approved managers available"}
              </button>
            </div>
          </form>

          <section className="rounded-xl border border-[var(--gb-border)] bg-white p-5">
            <h2 className="mb-4 text-lg font-bold text-[var(--gb-forest)]">Assigned stores</h2>
            {loading ? <p className="text-sm text-[var(--gb-muted)]">Loading stores…</p> : stores.length ? (
              <div className="divide-y divide-slate-100">
                {stores.map((store) => (
                  <article key={store._id} className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#eff4e9] text-[var(--gb-leaf)]"><Store size={19} /></span>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-[var(--gb-forest)]">{store.name}</h3>
                        <p className="mt-1 flex items-center gap-1 text-xs text-[var(--gb-muted)]"><MapPin size={13} /> {store.address}, {store.city}</p>
                        <p className="mt-1 text-xs text-[var(--gb-muted)]">{store.phone} · Manager ID {String(store.managerId).slice(-6)}</p>
                      </div>
                    </div>
                    <button type="button" onClick={() => toggleStore(store)} className={`rounded-md px-3 py-2 text-xs font-semibold ${store.isActive ? "bg-amber-50 text-amber-800" : "bg-green-50 text-green-800"}`}>
                      {store.isActive ? "Pause store" : "Activate store"}
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center text-sm text-[var(--gb-muted)]">
                No stores have been assigned yet. Approve a manager, then add their store.
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
