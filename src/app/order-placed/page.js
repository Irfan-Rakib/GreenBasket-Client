"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, PackageCheck, ShoppingBasket } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatTaka } from "@/lib/currency";

function OrderPlacedContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") || "";
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderId) return;
    let active = true;
    apiFetch(`/api/orders/${orderId}`)
      .then((response) => {
        if (active) setOrder(response.data);
      })
      .catch((err) => {
        if (active) setError(err.data?.message || "Order details couldn't be loaded.");
      });
    return () => {
      active = false;
    };
  }, [orderId]);
  const visibleError = error || (!orderId ? "The order number is missing." : "");

  return (
    <main className="gb-order-placed">
      <div className="gb-order-placed__icon"><CheckCircle2 size={34} /></div>
      <p className="gb-eyebrow">Order received</p>
      <h1>Your groceries are in good hands.</h1>
      {visibleError ? <p role="alert">{visibleError}</p> : order ? (
        <>
          <p>Order <strong>#{order._id?.slice(-6)}</strong> is placed. Track its progress from your account.</p>
          <div className="gb-order-placed__receipt">
            <span><PackageCheck size={17} /> {order.items?.length || 1} {order.items?.length === 1 ? "product" : "products"}</span>
            <strong>{formatTaka(order.amount)}</strong>
          </div>
        </>
      ) : <p>Loading your order details…</p>}
      <div className="gb-order-placed__actions">
        <Link href="/dashboard/user/orders" className="gb-button gb-button--primary">Track your order</Link>
        <Link href="/shop" className="gb-button gb-button--plain"><ShoppingBasket size={17} /> Shop more</Link>
      </div>
    </main>
  );
}

export default function OrderPlacedPage() {
  return (
    <Suspense fallback={<div className="gb-page-loading" role="status">Getting your order…</div>}>
      <OrderPlacedContent />
    </Suspense>
  );
}
