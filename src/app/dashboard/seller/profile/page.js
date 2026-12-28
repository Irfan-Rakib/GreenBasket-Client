"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import ProfileImageField from "@/components/ProfileImageField";
import UserAvatar from "@/components/UserAvatar";
import { Store } from "lucide-react";

const inputClass =
  "w-full rounded-lg border border-[var(--gb-border)] bg-white px-3.5 py-2.5 text-sm text-[var(--gb-ink)] outline-none focus:border-[var(--gb-leaf)] focus:ring-2 focus:ring-[#397a4b]/15";

export default function SellerProfile() {
  const { updateUser } = useAuth();
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    profileImage: "",
    profileImageData: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    apiFetch("/api/auth/me")
      .then(({ data }) => {
        setUser(data);
        setForm({
          name: data.name || "",
          phone: data.phone || "",
          address: data.address || "",
          profileImage: data.profileImage || "",
          profileImageData: "",
        });
      })
      .catch((err) => setError(err.data?.message || "Your profile could not be loaded."))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);
    try {
      const response = await apiFetch("/api/users/me", {
        method: "PUT",
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          profileImage: form.profileImageData || form.profileImage.trim() || null,
        }),
      });
      setUser(response.data);
      updateUser(response.data);
      setForm((current) => ({ ...current, profileImage: response.data.profileImage || "", profileImageData: "" }));
      setNotice("Profile saved.");
    } catch (err) {
      setError(err.data?.message || err.message || "Your profile could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-[var(--gb-muted)]">Loading your profile...</div>;
  }

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-[var(--gb-surface)] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--gb-forest)]">Manager profile</h1>
            <p className="mt-1 text-sm text-[var(--gb-muted)]">Update your account details and profile photo.</p>
          </div>
          <Link href="/dashboard/seller" className="text-sm font-semibold text-[var(--gb-leaf)] hover:underline">Back to dashboard</Link>
        </div>

        {error && <p role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        {notice && <p role="status" className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{notice}</p>}

        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <section className="h-fit rounded-2xl border border-[var(--gb-border)] bg-white p-6">
            <div className="flex items-center gap-4">
              <UserAvatar image={form.profileImageData || user?.profileImage} name={form.name || user?.name} size={64} className="text-xl" />
              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold text-[var(--gb-forest)]">{form.name || user?.name}</h2>
                <p className="truncate text-sm text-[var(--gb-muted)]">{user?.email}</p>
                <p className="mt-1 text-xs font-medium text-[var(--gb-leaf)]">Approved store manager</p>
              </div>
            </div>
            <Link href="/dashboard/seller/store" className="mt-6 flex items-center gap-3 rounded-xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-4 text-sm font-semibold text-[var(--gb-forest)] hover:border-[var(--gb-leaf)]">
              <Store className="h-5 w-5 text-[var(--gb-leaf)]" />
              <span>Manage store details</span>
            </Link>
            <p className="mt-3 text-xs leading-5 text-[var(--gb-muted)]">Business name, description, and store contact details are managed in your store profile.</p>
          </section>

          <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-[var(--gb-border)] bg-white p-6">
            <div>
              <label htmlFor="manager-name" className="mb-1.5 block text-sm font-medium text-[var(--gb-ink)]">Full name</label>
              <input id="manager-name" type="text" required minLength={2} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={inputClass} />
            </div>
            <div>
              <label htmlFor="manager-phone" className="mb-1.5 block text-sm font-medium text-[var(--gb-ink)]">Phone</label>
              <input id="manager-phone" type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className={inputClass} />
            </div>
            <div>
              <label htmlFor="manager-address" className="mb-1.5 block text-sm font-medium text-[var(--gb-ink)]">Address</label>
              <input id="manager-address" type="text" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} className={inputClass} />
            </div>
            <ProfileImageField
              id="manager-photo"
              name={form.name}
              imageUrl={form.profileImage}
              imageData={form.profileImageData}
              onImageUrlChange={(profileImage) => setForm((current) => ({ ...current, profileImage }))}
              onImageDataChange={(profileImageData) => setForm((current) => ({ ...current, profileImageData }))}
            />
            <button type="submit" disabled={saving} className="w-full rounded-lg bg-[var(--gb-forest)] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#24543b] disabled:cursor-not-allowed disabled:opacity-60">
              {saving ? "Saving profile…" : "Save changes"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
