"use client";

import { useState } from "react";
import Image from "next/image";
import { ImagePlus } from "lucide-react";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function ImagePreview({ src, name }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <span className="grid h-full w-full place-items-center bg-[#eff4e9] text-2xl font-semibold text-[#173b2c]">{name?.charAt(0)?.toUpperCase() || "U"}</span>;
  }

  return (
    <Image
      src={src}
      alt={name ? `${name}'s profile photo preview` : "Profile photo preview"}
      width={80}
      height={80}
      unoptimized
      onError={() => setFailed(true)}
      className="h-full w-full object-cover"
    />
  );
}

export default function ProfileImageField({
  id,
  name,
  imageUrl,
  imageData,
  onImageUrlChange,
  onImageDataChange,
}) {
  const [error, setError] = useState("");
  const preview = imageData || imageUrl;

  const handleFile = (event) => {
    const file = event.target.files?.[0];
    setError("");
    if (!file) return;

    if (!ACCEPTED_TYPES.has(file.type)) {
      setError("Choose a PNG, JPEG, or WebP photo.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setError("Photo must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setError("This photo could not be read. Choose another file.");
        return;
      }
      onImageUrlChange("");
      onImageDataChange(reader.result);
    };
    reader.onerror = () => setError("This photo could not be read. Choose another file.");
    reader.readAsDataURL(file);
  };

  return (
    <section className="rounded-xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-4">
      <div className="flex items-center gap-4">
        <span className="h-20 w-20 shrink-0 overflow-hidden rounded-full border border-[var(--gb-border)] bg-white">
          {preview
            ? <ImagePreview key={preview} src={preview} name={name} />
            : <span className="grid h-full w-full place-items-center bg-[#eff4e9] text-2xl font-semibold text-[#173b2c]">{name?.charAt(0)?.toUpperCase() || "U"}</span>}
        </span>
        <div className="min-w-0">
          <p className="font-semibold text-[var(--gb-forest)]">Profile photo</p>
          <p className="mt-1 text-xs leading-5 text-[var(--gb-muted)]">
            Upload a photo or use a public photo URL. Uploads are saved when you submit the form.
          </p>
        </div>
      </div>

      <label htmlFor={`${id}-file`} className="mt-4 block text-sm font-medium text-[var(--gb-ink)]">
        Upload a photo
      </label>
      <input
        id={`${id}-file`}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleFile}
        className="mt-1 block w-full text-sm text-[var(--gb-muted)] file:mr-3 file:rounded-lg file:border-0 file:bg-white file:px-3 file:py-2 file:font-semibold file:text-[var(--gb-forest)] hover:file:bg-[#eff4e9]"
      />
      <p className="mt-1 text-xs text-[var(--gb-muted)]">PNG, JPEG, or WebP. Maximum 5 MB.</p>

      <label htmlFor={`${id}-url`} className="mt-4 flex items-center gap-2 text-sm font-medium text-[var(--gb-ink)]">
        <ImagePlus className="h-4 w-4 text-[var(--gb-leaf)]" />
        Or use a photo URL
      </label>
      <input
        id={`${id}-url`}
        type="url"
        value={imageUrl}
        onChange={(event) => {
          setError("");
          onImageUrlChange(event.target.value);
          onImageDataChange("");
        }}
        placeholder="https://example.com/photo.jpg"
        className="mt-1 w-full rounded-lg border border-[var(--gb-border)] bg-white px-3 py-2.5 text-sm text-[var(--gb-ink)] outline-none focus:border-[var(--gb-leaf)] focus:ring-2 focus:ring-[#397a4b]/15"
      />
      {error && <p className="mt-2 text-sm text-red-700" role="alert">{error}</p>}
    </section>
  );
}
