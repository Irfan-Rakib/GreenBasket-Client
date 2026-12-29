"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, CreditCard, LockKeyhole, Truck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { apiFetch } from "@/lib/api";
import { formatTaka } from "@/lib/currency";

const money = formatTaka;
const addressForUser = (user) => {
  const address = user?.address && typeof user.address === "object" ? user.address : {};
  return {
    name: user?.name || "",
    phone: user?.phone || "",
    street: address.street || "",
    city: address.city || "",
    zip: address.zip || "",
  };
};

export default function CheckoutPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { cart, loading: cartLoading, refreshCart } = useCart();
  const [form, setForm] = useState(null);
  const formValues = form || addressForUser(user);
  const [paymentMethod, setPaymentMethod] = useState("stripe");
  const [pendingOrderId, setPendingOrderId] = useState("");
  const [pendingOrderReady, setPendingOrderReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      if (!user || authLoading) {
        setPendingOrderReady(true);
        return;
      }
      const saved = sessionStorage.getItem("greenbasket-pending-order");
      if (saved) {
        try {
          const pending = JSON.parse(saved);
          if (pending.paymentMethod === "stripe" && pending.orderId) {
            setPendingOrderId(pending.orderId);
            setPaymentMethod("stripe");
          }
        } catch {
          sessionStorage.removeItem("greenbasket-pending-order");
        }
      }
      setPendingOrderReady(true);
    });
    return () => { active = false; };
  }, [user, authLoading]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...(current || addressForUser(user)), [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);
    try {
      if (paymentMethod === "stripe") {
        let orderId = pendingOrderId;
        if (!orderId) {
          const orderResponse = await apiFetch("/api/orders", {
            method: "POST",
            body: JSON.stringify({ shippingAddress: formValues, paymentMethod }),
          });
          orderId = orderResponse.data._id;
          setPendingOrderId(orderId);
          sessionStorage.setItem("greenbasket-pending-order", JSON.stringify({ orderId, paymentMethod }));
        }
        const checkoutResponse = await apiFetch("/api/payments/checkout", {
          method: "POST",
          body: JSON.stringify({ orderId }),
        });
        if (checkoutResponse.data?.paid && checkoutResponse.data?.sessionId) {
          router.push(`/payment/success?session_id=${encodeURIComponent(checkoutResponse.data.sessionId)}`);
          return;
        }
        if (typeof checkoutResponse.data?.url !== "string" || !checkoutResponse.data.url) {
          throw new Error("Stripe did not return a checkout link. Cancel this pending order or try again.");
        }
        window.location.assign(checkoutResponse.data.url);
        return;
      }

      const response = await apiFetch("/api/orders", {
        method: "POST",
        body: JSON.stringify({ shippingAddress: formValues, paymentMethod }),
      });
      sessionStorage.removeItem("greenbasket-pending-order");
      await refreshCart();
      router.push(`/order-placed?orderId=${response.data._id}`);
    } catch (err) {
      setError(err.data?.message || "Checkout could not be completed. Review your details and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const cancelPendingOrder = async () => {
    if (!pendingOrderId) return;
    setError("");
    setNotice("");
    setSubmitting(true);
    try {
      await apiFetch("/api/payments/cancel", {
        method: "POST",
        body: JSON.stringify({ orderId: pendingOrderId }),
      });
      sessionStorage.removeItem("greenbasket-pending-order");
      setPendingOrderId("");
      setPaymentMethod("cod");
      setNotice("Stripe checkout cancelled. Cash on delivery is selected; choose Stripe to retry online.");
      await refreshCart();
    } catch (err) {
      setError(err.data?.message || "The pending Stripe checkout could not be cancelled.");
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || cartLoading || !pendingOrderReady) return <div className="gb-page-loading" role="status">Preparing your checkout...</div>;
  if (user?.role !== "user") {
    return (
      <main className="gb-container gb-checkout-empty">
        <h1>Shopping orders are for buyer accounts</h1>
        <p>{user ? "Store managers and administrators can manage GreenBasket, but only buyer accounts can place grocery orders." : "Sign in with a buyer account to place your grocery order."}</p>
        <Link href={user ? "/shop" : "/login?next=%2Fcheckout"} className="gb-button gb-button--primary">
          {user ? "Browse groceries" : "Sign in"}
        </Link>
      </main>
    );
  }
  if (cart.items.length === 0 && !pendingOrderId) {
    return (
      <main className="gb-container gb-checkout-empty">
        <h1>Your basket is empty</h1>
        <p>Add groceries from a neighborhood store before checkout.</p>
        <Link href="/shop" className="gb-button gb-button--primary">Go to shop</Link>
      </main>
    );
  }

  const unavailable = cart.items.some((item) => item.unavailable || !item.product);

  return (
    <main className="gb-checkout-page">
      <div className="gb-container">
        <div className="gb-checkout-heading">
          <Link href="/cart"><ArrowLeft size={16} /> Back to basket</Link>
          <h1>Delivery and payment</h1>
        </div>
        <form onSubmit={handleSubmit} className="gb-checkout-layout">
          <section className="gb-checkout-form">
            <div className="gb-checkout-panel">
              <h2><Truck size={19} /> Delivery address</h2>
              {pendingOrderId && <p className="gb-order-summary__note">This address is saved to your pending Stripe order. Cancel that checkout before starting a new order with different details.</p>}
              <div className="gb-checkout-fields">
                <label>Full name<input name="name" autoComplete="name" required disabled={Boolean(pendingOrderId)} value={formValues.name} onChange={handleChange} /></label>
                <label>Phone number<input name="phone" type="tel" autoComplete="tel" required disabled={Boolean(pendingOrderId)} value={formValues.phone} onChange={handleChange} /></label>
                <label className="gb-checkout-fields__wide">Street address<input name="street" autoComplete="street-address" required disabled={Boolean(pendingOrderId)} value={formValues.street} onChange={handleChange} /></label>
                <label>City<input name="city" autoComplete="address-level2" required disabled={Boolean(pendingOrderId)} value={formValues.city} onChange={handleChange} /></label>
                <label>Postcode<input name="zip" autoComplete="postal-code" required disabled={Boolean(pendingOrderId)} value={formValues.zip} onChange={handleChange} /></label>
              </div>
            </div>
            <div className="gb-checkout-panel">
              <h2><CreditCard size={19} /> How would you like to pay?</h2>
              <label className={`gb-payment-choice ${paymentMethod === "stripe" ? "is-selected" : ""}`}>
                <input type="radio" name="paymentMethod" value="stripe" checked={paymentMethod === "stripe"} onChange={(event) => setPaymentMethod(event.target.value)} />
                <span><strong>Pay online with Stripe</strong><small>Secure card payment before delivery</small></span>
                <CreditCard size={19} />
              </label>
              <label className={`gb-payment-choice ${paymentMethod === "cod" ? "is-selected" : ""} ${pendingOrderId ? "is-disabled" : ""}`}>
                <input type="radio" name="paymentMethod" value="cod" checked={paymentMethod === "cod"} disabled={Boolean(pendingOrderId)} onChange={(event) => setPaymentMethod(event.target.value)} />
                <span><strong>Cash on delivery</strong><small>{pendingOrderId ? "Unavailable while a Stripe order is pending" : "Pay when your groceries arrive"}</small></span>
                <LockKeyhole size={19} />
              </label>
              {pendingOrderId && (
                <button type="button" onClick={cancelPendingOrder} disabled={submitting} className="gb-button gb-button--plain mt-3 w-full" aria-label="Cancel pending Stripe order and switch to cash on delivery">
                  {submitting ? "Cancelling Stripe checkout..." : "Cancel Stripe checkout and switch to cash"}
                </button>
              )}
            </div>
            {error && <div className="gb-cart-alert" role="alert">{error}</div>}
            {notice && <p className="gb-order-summary__note" role="status">{notice}</p>}
            {unavailable && <div className="gb-cart-alert" role="alert">A basket item is no longer available. <Link href="/cart">Update your basket</Link> before checkout.</div>}
            <button type="submit" disabled={submitting || unavailable || (cart.items.length === 0 && !pendingOrderId)} className="gb-button gb-button--primary gb-checkout-submit">
              {submitting ? "Placing your order…" : paymentMethod === "cod" ? "Place cash-on-delivery order" : "Continue to Stripe"}
              {submitting ? <span className="gb-spinner" /> : <CheckCircle2 size={17} />}
            </button>
          </section>

          <aside className="gb-order-summary">
            <h2>Your order</h2>
            {cart.store && <p className="gb-cart-store">From <strong>{cart.store.name}</strong></p>}
            {cart.items.map((item) => (
              <div className="gb-checkout-line" key={item.product?._id || item.productId}>
                <span>{item.quantity} × {item.product?.title || "Unavailable product"}</span>
                <strong>{money(item.lineTotal)}</strong>
              </div>
            ))}
            <div><span>Subtotal</span><strong>{money(cart.subtotal)}</strong></div>
            {cart.savings > 0 && <div className="gb-order-summary__savings"><span>Store offers</span><strong>−{money(cart.savings)}</strong></div>}
            <div><span>Delivery</span><strong>{cart.deliveryFee === 0 ? "Free" : money(cart.deliveryFee)}</strong></div>
            <div className="gb-order-summary__total"><span>Total</span><strong>{money(cart.total)}</strong></div>
            <p className="gb-order-summary__note">Delivery from one local store, packed with care.</p>
          </aside>
        </form>
      </div>
    </main>
  );
}
