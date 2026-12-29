"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, PackagePlus, Store, ImagePlus } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { readImageFile } from "@/lib/image";
import Image from "next/image";

const blankProduct = {
  title: "",
  description: "",
  categoryId: "",
  unit: "",
  price: "",
  discountPrice: "",
  stock: "",
  location: "",
  images: [],
};

export default function CreateProductPage() {
  const router = useRouter();
  const [form, setForm] = useState(blankProduct);
  const [categories, setCategories] = useState([]);
  const [store, setStore] = useState(null);
  const [loadingStore, setLoadingStore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState("");
  const [imageInput, setImageInput] = useState("");
  const [uploadedImage, setUploadedImage] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([apiFetch("/api/categories/"), apiFetch("/api/stores/mine")])
      .then(([categoryResponse, storeResponse]) => {
        if (!active) return;
        setCategories(categoryResponse.data || []);
        setStore(storeResponse.data || null);
      })
      .catch((err) => {
        if (active) setError(err.data?.message || "Product setup information couldn't be loaded.");
      })
      .finally(() => {
        if (active) setLoadingStore(false);
      });
    return () => { active = false; };
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await apiFetch("/api/products", {
        method: "POST",
        body: JSON.stringify(form),
      });
      router.push("/dashboard/seller/listings?created=1");
    } catch (err) {
      setError(err.data?.message || "Product couldn't be added.");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setError("");
    try {
      const imageData = await readImageFile(file);
      setUploadedImage(imageData);
      setForm((current) => ({
        ...current,
        images: [...imageInput.split(",").map((image) => image.trim()).filter(Boolean), imageData],
      }));
    } catch (uploadError) {
      setError(uploadError.message);
      event.target.value = "";
    } finally {
      setUploadingImage(false);
    }
  };

  if (loadingStore) return <div className="gb-page-loading" role="status">Preparing your product form…</div>;

  return (
    <main className="min-h-screen bg-[var(--gb-surface)] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <Link href="/dashboard/seller/listings" className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--gb-leaf)]"><ArrowLeft size={15} /> Back to products</Link>
        <div className="mb-6 mt-3 flex items-start gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-lg bg-[#e7efdc] text-[var(--gb-forest)]"><PackagePlus size={21} /></span>
          <div>
            <h1 className="text-3xl font-bold text-[var(--gb-forest)]">Add a product</h1>
            <p className="mt-1 text-sm text-[var(--gb-muted)]">Give shoppers the details they need to add it to their basket.</p>
          </div>
        </div>
        {error && <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
        {!store ? (
          <div className="rounded-xl border border-[var(--gb-border)] bg-white p-6">
            <Store size={24} className="text-[var(--gb-leaf)]" />
            <h2 className="mt-3 text-lg font-bold text-[var(--gb-forest)]">Your store hasn’t been assigned</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--gb-muted)]">An administrator needs to connect your approved manager account to a store before you can publish products.</p>
            <Link href="/dashboard/seller/store" className="mt-4 inline-block text-sm font-semibold text-[var(--gb-leaf)]">View store setup</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-5 rounded-xl border border-[var(--gb-border)] bg-white p-6">
            <p className="rounded-lg bg-[#f2f5e8] px-3 py-2 text-sm text-[var(--gb-forest)]">Adding to <strong>{store.name}</strong> · {store.city}</p>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">Product name
              <input required maxLength={120} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="rounded-md border border-slate-200 px-3 py-2.5 font-normal" placeholder="e.g. Sweet local strawberries" />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">Description
              <textarea required rows={4} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="rounded-md border border-slate-200 px-3 py-2.5 font-normal" placeholder="Tell shoppers what makes this product worth adding." />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm font-semibold text-slate-700">Aisle
                <select required value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })} className="rounded-md border border-slate-200 bg-white px-3 py-2.5 font-normal">
                  <option value="">Choose a category</option>
                  {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
                </select>
              </label>
              <label className="grid gap-1.5 text-sm font-semibold text-slate-700">Unit
                <input required maxLength={40} value={form.unit} onChange={(event) => setForm({ ...form, unit: event.target.value })} className="rounded-md border border-slate-200 px-3 py-2.5 font-normal" placeholder="kg, 500 g, each, bunch" />
              </label>
              <label className="grid gap-1.5 text-sm font-semibold text-slate-700">Price per unit (৳)
                <input required type="number" min="0.01" step="0.01" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} className="rounded-md border border-slate-200 px-3 py-2.5 font-normal" />
              </label>
              <label className="grid gap-1.5 text-sm font-semibold text-slate-700">Sale price (৳) <span className="font-normal text-slate-500">(optional)</span>
                <input type="number" min="0.01" step="0.01" value={form.discountPrice} onChange={(event) => setForm({ ...form, discountPrice: event.target.value })} className="rounded-md border border-slate-200 px-3 py-2.5 font-normal" />
              </label>
              <label className="grid gap-1.5 text-sm font-semibold text-slate-700">Available stock
                <input required type="number" min="0" step="1" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} className="rounded-md border border-slate-200 px-3 py-2.5 font-normal" />
              </label>
              <label className="grid gap-1.5 text-sm font-semibold text-slate-700">Pickup city
                <input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} className="rounded-md border border-slate-200 px-3 py-2.5 font-normal" placeholder={store.city} />
              </label>
            </div>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">Product image URLs <span className="font-normal text-slate-500">(comma separated)</span>
              <input value={imageInput} onChange={(event) => {
                const value = event.target.value;
                setImageInput(value);
                setForm((current) => ({
                  ...current,
                  images: [...value.split(",").map((image) => image.trim()).filter(Boolean), ...(uploadedImage ? [uploadedImage] : [])],
                }));
              }} className="rounded-md border border-slate-200 px-3 py-2.5 font-normal" placeholder="https://example.com/produce.jpg" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-slate-700">
              <span>Or upload a product photo</span>
              <span className="flex items-center gap-2 rounded-md border border-dashed border-slate-300 px-3 py-3 font-normal text-slate-600 focus-within:ring-2 focus-within:ring-[var(--gb-leaf)]">
                <ImagePlus size={18} className="text-[var(--gb-leaf)]" />
                Choose a PNG, JPEG, or WebP photo (up to 5 MB)
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleImageUpload} className="sr-only" />
              </span>
            </label>
            {uploadedImage && (
              <div className="relative h-24 w-24 overflow-hidden rounded-lg border border-[var(--gb-border)]">
                <Image src={uploadedImage} alt="Product photo preview" fill unoptimized sizes="96px" className="object-cover" />
              </div>
            )}
            <button type="submit" disabled={loading || uploadingImage} className="rounded-md bg-[var(--gb-forest)] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">
              {uploadingImage ? "Preparing photo…" : loading ? "Adding product…" : "Add product to store"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
