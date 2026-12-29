"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { formatTaka } from "@/lib/currency";
import { ShoppingBag, Plus } from "lucide-react";

export default function ProductCard({ product }) {
  const router = useRouter();
  const { user } = useAuth();
  const { addItem } = useCart();
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const salePrice = product.discountPrice || product.price;
  const inStock = Number(product.stock) > 0;

  const handleAdd = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    setError("");
    if (!user) {
      router.push(`/login?next=${encodeURIComponent("/cart")}`);
      return;
    }
    setAdding(true);
    try {
      await addItem(product._id, 1);
    } catch (err) {
      if (err.status === 401) router.push(`/login?next=${encodeURIComponent("/cart")}`);
      else setError(err.data?.message || "This product could not be added.");
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="gb-product-card">
      <Link href={`/product/${product._id}`} className="gb-product-card__link">
        <div className="gb-product-card__image">
          {product.images?.[0] ? (
            <Image
              src={product.images[0]}
              alt={product.title}
              fill
              unoptimized
              sizes="(max-width: 640px) 48vw, (max-width: 1024px) 30vw, 22vw"
            />
          ) : (
            <span aria-hidden="true" className="gb-product-card__placeholder">✳</span>
          )}
          {product.discountPrice && (
            <span className="gb-product-card__sale">On sale</span>
          )}
        </div>
        <div className="gb-product-card__details">
          <p className="gb-product-card__category">{product.category?.name || "Groceries"}</p>
          <h3>{product.title}</h3>
          <p className="gb-product-card__store">{product.store?.name || product.location || "Local store"}</p>
          <div className="gb-product-card__price">
            <strong>{formatTaka(salePrice)}</strong>
            <span> / {product.unit || "each"}</span>
            {product.discountPrice && (
              <del>{formatTaka(product.price)}</del>
            )}
          </div>
        </div>
      </Link>
      <div className="gb-product-card__footer">
        <span className={inStock ? "gb-stock gb-stock--available" : "gb-stock"}>
          {inStock ? "In stock" : "Out of stock"}
        </span>
        <button
          type="button"
          onClick={handleAdd}
          disabled={!inStock || adding}
          aria-label={`Add ${product.title} to cart`}
          className="gb-product-card__add"
        >
          {adding ? <span className="gb-spinner" /> : <><Plus size={16} /><ShoppingBag size={16} /></>}
        </button>
      </div>
      {error && <p className="gb-product-card__error" role="status">{error}</p>}
    </article>
  );
}
