"use client";

import { useState } from "react";
import Image from "next/image";

function AvatarPhoto({ src, name, size }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span className="grid h-full w-full place-items-center bg-[#eff4e9] font-semibold text-[#173b2c]">
        {name?.trim()?.charAt(0)?.toUpperCase() || "U"}
      </span>
    );
  }

  return (
    <Image
      src={src}
      alt={name ? `${name}'s profile photo` : "Profile photo"}
      width={size}
      height={size}
      unoptimized
      onError={() => setFailed(true)}
      className="h-full w-full object-cover"
    />
  );
}

export default function UserAvatar({ image, name, size = 36, className = "" }) {
  return (
    <span
      className={`inline-grid shrink-0 overflow-hidden rounded-full bg-[#eff4e9] text-[#173b2c] ${className}`}
      style={{ width: size, height: size }}
    >
      {image
        ? <AvatarPhoto key={image} src={image} name={name} size={size} />
        : (
          <span className="grid h-full w-full place-items-center font-semibold">
            {name?.trim()?.charAt(0)?.toUpperCase() || "U"}
          </span>
        )}
    </span>
  );
}
