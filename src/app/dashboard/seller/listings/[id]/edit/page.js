"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ImagePlus } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { readImageFile } from "@/lib/image";
import Image from "next/image";

export default function EditProductPage() {
  const { id } = useParams();
  const router = useRouter();
  const [form, setForm] = useState({ title: "", description: "", categoryId: "", unit: "", price: "", discountPrice: "", stock: "", location: "", images: [] });
  const [categories, setCategories] = useState([]);
  const [imageInput, setImageInput] = useState("");
  const [uploadedImage, setUploadedImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([apiFetch("/api/categories/"), apiFetch(`/api/products/${id}`)])
      .then(([categoryResponse, productResponse]) => {
        if (!active) return;
        const product = productResponse.data;
        setCategories(categoryResponse.data || []);
        const images = product.images || [];
        setImageInput(images.join(", "));
        setForm({
          title: product.title || "",
          description: product.description || "",
          categoryId: product.categoryId?._id || product.categoryId || "",
          unit: product.unit || "",
          price: product.price || "",
          discountPrice: product.discountPrice || "",
          stock: product.stock ?? 0,
          location: product.location || "",
          images,
        });
      })
      .catch((err) => {
        if (active) setError(err.data?.message || "Product details couldn't be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [id]);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await apiFetch(`/api/products/${id}`, { method: "PUT", body: JSON.stringify(form) });
      router.push("/dashboard/seller/listings?updated=1");
    } catch (err) {
      setError(err.data?.message || "Product couldn't be updated.");
    } finally {
      setSaving(false);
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

  if (loading) return <div className="gb-page-loading" role="status">Loading product…</div>;

  return (
    <main className="min-h-screen bg-[var(--gb-surface)] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <Link href="/dashboard/seller/listings" className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--gb-leaf)]"><ArrowLeft size={15} /> Back to products</Link>
        <h1 className="mb-6 mt-3 text-3xl font-bold text-[var(--gb-forest)]">Edit product</h1>
        {error && <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
        <form onSubmit={submit} className="grid gap-5 rounded-xl border border-[var(--gb-border)] bg-white p-6">
          <label className="grid gap-1.5 text-sm font-semibold text-slate-700">Product name
            <input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="rounded-md border border-slate-200 px-3 py-2.5 font-normal" />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold text-slate-700">Description
            <textarea required rows={4} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="rounded-md border border-slate-200 px-3 py-2.5 font-normal" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">Aisle
              <select required value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })} className="rounded-md border border-slate-200 bg-white px-3 py-2.5 font-normal">
                <option value="">Choose a category</option>
                {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">Unit
              <input required value={form.unit} onChange={(event) => setForm({ ...form, unit: event.target.value })} className="rounded-md border border-slate-200 px-3 py-2.5 font-normal" />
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
              <input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} className="rounded-md border border-slate-200 px-3 py-2.5 font-normal" />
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
            }} className="rounded-md border border-slate-200 px-3 py-2.5 font-normal" />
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
          <button type="submit" disabled={saving || uploadingImage} className="rounded-md bg-[var(--gb-forest)] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">
            {uploadingImage ? "Preparing photo…" : saving ? "Saving…" : "Save product"}
          </button>
        </form>
      </div>
    </main>
  );
}
