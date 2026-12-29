"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { formatTaka } from "@/lib/currency";

const money = formatTaka;

export default function CartPage() {
  const { user, loading: authLoading } = useAuth();
  const { cart, loading, error: cartError, updateItem, removeItem } = useCart();
  const [busyId, setBusyId] = useState("");
  const [actionError, setActionError] = useState("");

  const updateQuantity = async (item, quantity) => {
    const productId = item.product?._id || item.productId;
    setBusyId(productId);
    setActionError("");
    try {
      await updateItem(productId, quantity);
    } catch (err) {
      setActionError(err.data?.message || "Cart quantity couldn't be updated.");
    } finally {
      setBusyId("");
    }
  };

  const remove = async (item) => {
    const productId = item.product?._id || item.productId;
    setBusyId(productId);
    setActionError("");
    try {
      await removeItem(productId);
    } catch (err) {
      setActionError(err.data?.message || "This product couldn't be removed.");
    } finally {
      setBusyId("");
    }
  };

  const unavailable = cart.items.some((item) => item.unavailable || !item.product);

  return (
    <main className="gb-cart-page">
      <div className="gb-container">
        <div className="gb-cart-page__heading">
          <div>
            <p className="gb-eyebrow">Your neighborhood basket</p>
            <h1>Your basket</h1>
            <p>{cart.itemCount} {cart.itemCount === 1 ? "item" : "items"} ready when you are.</p>
          </div>
          <Link href="/shop" className="gb-text-link">Keep shopping <ArrowRight size={16} /></Link>
        </div>

        {(cartError || actionError) && (
          <div className="gb-cart-alert" role="alert">{actionError || cartError}</div>
        )}

        {authLoading || loading ? (
          <div className="gb-cart-loading" role="status">Loading your basket…</div>
        ) : cart.items.length === 0 ? (
          <div className="gb-state gb-cart-empty">
            <ShoppingBag size={32} />
            <h2>Your basket is taking a break</h2>
            <p>Find something fresh from a store around the neighborhood.</p>
            <Link href="/shop" className="gb-button gb-button--primary">Shop groceries <ArrowRight size={16} /></Link>
          </div>
        ) : (
          <div className="gb-cart-layout">
            <section className="gb-cart-items" aria-label="Items in your basket">
              {cart.store && <p className="gb-cart-store">Your groceries are from <strong>{cart.store.name}</strong></p>}
              {cart.items.map((item) => {
                const product = item.product;
                const productId = product?._id || item.productId;
                return (
                  <article className="gb-cart-item" key={productId}>
                    <Link href={`/product/${productId}`} className="gb-cart-item__image">
                      {product?.images?.[0] ? (
                        <Image src={product.images[0]} alt={product.title} fill unoptimized sizes="92px" />
                      ) : <span aria-hidden="true">🥬</span>}
                    </Link>
                    <div className="gb-cart-item__details">
                      <Link href={`/product/${productId}`}><h2>{product?.title || "Unavailable product"}</h2></Link>
                      <p>{money(item.unitPrice)} / {product?.unit || "unit"}</p>
                      {item.unavailable && <span className="gb-cart-item__warning">No longer available in this quantity</span>}
                      <div className="gb-quantity">
                        <button type="button" aria-label="Decrease quantity" disabled={busyId === productId || item.quantity <= 1} onClick={() => updateQuantity(item, item.quantity - 1)}><Minus size={14} /></button>
                        <span>{item.quantity}</span>
                        <button type="button" aria-label="Increase quantity" disabled={busyId === productId || item.quantity >= (product?.stock || 0) || item.unavailable} onClick={() => updateQuantity(item, item.quantity + 1)}><Plus size={14} /></button>
                      </div>
                    </div>
                    <div className="gb-cart-item__side">
                      <strong>{money(item.lineTotal)}</strong>
                      <button type="button" aria-label={`Remove ${product?.title || "product"}`} disabled={busyId === productId} onClick={() => remove(item)}><Trash2 size={17} /></button>
                    </div>
                  </article>
                );
              })}
              {unavailable && (
                <p className="gb-cart-item__warning" role="status">Update or remove unavailable items before checking out.</p>
              )}
            </section>

            <aside className="gb-order-summary">
              <h2>Order summary</h2>
              <div><span>Subtotal</span><strong>{money(cart.subtotal)}</strong></div>
              {cart.savings > 0 && <div className="gb-order-summary__savings"><span>Store offers</span><strong>−{money(cart.savings)}</strong></div>}
              <div><span>Delivery</span><strong>{cart.deliveryFee === 0 ? "Free" : money(cart.deliveryFee)}</strong></div>
              {cart.deliveryFee > 0 && <p className="gb-order-summary__hint">Free delivery on baskets of {formatTaka(50)} or more.</p>}
              <div className="gb-order-summary__total"><span>Total</span><strong>{money(cart.total)}</strong></div>
              {user?.role === "user" ? (
                <>
                  <Link href="/checkout" aria-disabled={unavailable || cart.items.length === 0} className={`gb-button gb-button--primary gb-order-summary__checkout ${unavailable ? "is-disabled" : ""}`}>
                    Continue to checkout <ArrowRight size={17} />
                  </Link>
                  <p className="gb-order-summary__note">Secure checkout with Stripe or cash on delivery.</p>
                </>
              ) : (
                <p className="gb-order-summary__note" role="status">
                  {user ? "Only buyer accounts can place grocery orders." : <> <Link href="/login?next=%2Fcart" className="gb-text-link">Sign in with a buyer account</Link> to place an order. </>}
                </p>
              )}
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
