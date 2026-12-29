"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { ArrowLeft, MapPin, Minus, Plus, ShoppingBag, Store, Truck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { apiFetch } from "@/lib/api";
import { formatTaka } from "@/lib/currency";

export default function ProductDetail() {
  const { id } = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    let active = true;
    apiFetch(`/api/products/${id}`)
      .then((response) => {
        if (active) setProduct(response.data);
      })
      .catch((err) => {
        if (active) setError(err.data?.message || "This product is not available.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authLoading, user, id, pathname, router]);

  const addToCart = async () => {
    setError("");
    setNotice("");
    setAdding(true);
    try {
      await addItem(product._id, quantity);
      setNotice(`${quantity} ${quantity === 1 ? "item" : "items"} added to your cart.`);
    } catch (err) {
      setError(err.data?.message || "This product could not be added to your cart.");
    } finally {
      setAdding(false);
    }
  };

  if (authLoading || loading) {
    return <div className="gb-page-loading" role="status">Getting this product…</div>;
  }

  if (!user) return <div className="gb-page-loading" role="status">Taking you to sign in…</div>;

  if (error && !product) {
    return (
      <main className="gb-container gb-product-error">
        <h1>We couldn’t find that product</h1>
        <p>{error}</p>
        <Link href="/shop" className="gb-button gb-button--primary"><ArrowLeft size={16} /> Back to shop</Link>
      </main>
    );
  }

  if (!product) return null;

  const price = product.discountPrice || product.price;
  const inStock = Number(product.stock) > 0;

  return (
    <main className="gb-product-detail">
      <div className="gb-container">
        <nav className="gb-product-detail__crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span>/</span><Link href="/shop">Shop</Link><span>/</span>
          <Link href={`/shop?categoryId=${product.categoryId}`}>{product.category?.name || "Groceries"}</Link>
        </nav>
        <div className="gb-product-detail__grid">
          <div className="gb-product-detail__photo">
            {product.images?.[0] ? (
              <Image src={product.images[0]} alt={product.title} fill unoptimized sizes="(max-width: 800px) 100vw, 55vw" />
            ) : (
              <span aria-hidden="true">🥬</span>
            )}
          </div>
          <section className="gb-product-detail__info">
            <p className="gb-eyebrow">{product.category?.name || "Local groceries"}</p>
            <h1>{product.title}</h1>
            <p className="gb-product-detail__store">
              <Store size={16} />
              <Link href={product.store?._id ? `/shop?storeId=${product.store._id}` : "/stores"}>
                {product.store?.name || "Neighborhood store"}
              </Link>
            </p>
            <p className="gb-product-detail__description">{product.description}</p>
            <div className="gb-product-detail__price">
              <strong>{formatTaka(price)}</strong>
              <span>per {product.unit || "each"}</span>
              {product.discountPrice && <del>{formatTaka(product.price)}</del>}
            </div>
            <div className="gb-product-detail__facts">
              <span className={inStock ? "gb-stock gb-stock--available" : "gb-stock"}>
                {inStock ? "Ready for your basket" : "Currently out of stock"}
              </span>
              {product.store?.city && <span><MapPin size={15} /> {product.store.city}</span>}
              <span><Truck size={15} /> Local delivery available</span>
            </div>
            <div className="gb-product-detail__purchase">
              <div className="gb-quantity" aria-label="Product quantity">
                <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}><Minus size={15} /></button>
                <span aria-live="polite">{quantity}</span>
                <button type="button" aria-label="Increase quantity" disabled={quantity >= product.stock} onClick={() => setQuantity((value) => Math.min(product.stock, value + 1))}><Plus size={15} /></button>
              </div>
              <button type="button" className="gb-button gb-button--primary" disabled={!inStock || adding} onClick={addToCart}>
                <ShoppingBag size={17} /> {adding ? "Adding…" : "Add to basket"}
              </button>
            </div>
            {notice && <p className="gb-product-detail__notice" role="status">{notice} <Link href="/cart">View basket</Link></p>}
            {error && <p className="gb-product-detail__error" role="alert">{error}</p>}
          </section>
        </div>
      </div>
    </main>
  );
}
