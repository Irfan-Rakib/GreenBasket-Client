"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { ArrowRight, Package, Shield } from "lucide-react";

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") || "";
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(Boolean(orderId));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderId) return;
    let cancelled = false;
    (async () => {
      try {
        await apiFetch("/api/payments/cancel", {
          method: "POST",
          body: JSON.stringify({ orderId }),
        });
        sessionStorage.removeItem("greenbasket-pending-order");
        const data = await apiFetch(`/api/orders/${orderId}`);
        if (cancelled) return;
        setOrder(data.data || null);
      } catch (err) {
        if (!cancelled) setError(err.data?.message || "Checkout could not be cancelled.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center py-24 px-4 text-center">
      <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <span className="text-yellow-600 text-2xl">⚠</span>
      </div>
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Cancelled</h1>
      <p className="text-gray-500 mb-2">{error || "Your checkout was cancelled. No payment was made."}</p>
      {order && (
        <p className="text-sm text-gray-500 mb-8">
          Order #{order._id?.toString().slice(-6)} was cancelled. Your basket is ready when you are.
        </p>
      )}
      <div className="flex flex-wrap gap-3 justify-center">
        <Link href="/dashboard/user/orders" className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-100 flex items-center gap-2">
          <Package className="w-4 h-4" /> View Orders
        </Link>
        <Link href="/cart" className="px-6 py-3 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-100 flex items-center gap-2">
          <ArrowRight className="w-4 h-4" /> Return to basket
        </Link>
      </div>
      <div className="mt-8 flex items-center gap-2 text-sm text-gray-500">
        <Shield className="w-4 h-4 text-green-600" />
        <span>Reserved stock has been released. Your basket is unchanged.</span>
      </div>
    </div>
  );
}

export default function PaymentCancel() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>}>
      <PaymentCancelContent />
    </Suspense>
  );
}