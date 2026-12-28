"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { CheckCircle, ArrowRight, CreditCard } from "lucide-react";
import { useCart } from "@/context/CartContext";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const { refreshCart } = useCart();
  const sessionId = searchParams.get("session_id") || "";
  const [verified, setVerified] = useState(false);
  const [verifying, setVerifying] = useState(Boolean(sessionId));
  const [error, setError] = useState(sessionId ? "" : "Missing Stripe session ID.");
  const [order, setOrder] = useState(null);

  const verify = async () => {
    if (!sessionId) {
      setError("Missing Stripe session ID.");
      setVerifying(false);
      return;
    }
    setVerifying(true);
    setError("");
    try {
      const result = await apiFetch("/api/payments/verify", {
        method: "POST",
        body: JSON.stringify({ sessionId }),
      });
      const paid = result.data?.payment?.status === "paid" || result.data?.order?.paymentStatus === "paid";
      setOrder(result.data?.order || null);
      if (paid) {
        setVerified(true);
        sessionStorage.removeItem("greenbasket-pending-order");
        await refreshCart();
      } else {
        setVerified(false);
        const statusLabel = result.data?.status || result.data?.payment?.status || "unpaid";
        setError(`Payment is not completed yet (status: ${statusLabel}). Please check again in a moment.`);
      }
    } catch (err) {
      setError(err.data?.message || "Verification failed");
    } finally {
      setVerifying(false);
    }
  };

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;
    (async () => {
      try {
        const result = await apiFetch("/api/payments/verify", {
          method: "POST",
          body: JSON.stringify({ sessionId }),
        });
        if (cancelled) return;
        const paid = result.data?.payment?.status === "paid" || result.data?.order?.paymentStatus === "paid";
        setOrder(result.data?.order || null);
        if (paid) {
          setVerified(true);
          sessionStorage.removeItem("greenbasket-pending-order");
          await refreshCart();
        } else {
          setVerified(false);
          const statusLabel = result.data?.status || result.data?.payment?.status || "unpaid";
          setError(`Payment is not completed yet (status: ${statusLabel}). Please check again in a moment.`);
        }
      } catch (err) {
        if (cancelled) return;
        setError(err.data?.message || "Verification failed");
      } finally {
        if (!cancelled) setVerifying(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sessionId, refreshCart]);

  if (verifying) return (
    <div className="min-h-screen flex flex-col items-center justify-center py-24 text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mb-6"></div>
      <p className="text-gray-500">Verifying payment...</p>
    </div>
  );

  if (verified) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center py-24 px-4 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Successful!</h1>
        <p className="text-gray-500 mb-2">Your groceries are being prepared by the store. Thanks for shopping local.</p>
        {order && (
          <p className="text-sm text-gray-500 mb-8">Order #{order._id?.toString().slice(-6)}</p>
        )}
        <div className="flex gap-3 justify-center">
          <Link href="/dashboard/user/orders" className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 flex items-center gap-2">
            <ArrowRight className="w-4 h-4" /> View Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center py-24 px-4 text-center">
      <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <CreditCard className="w-8 h-8 text-red-600" />
      </div>
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Verification Failed</h1>
      <p className="text-gray-500 mb-8">{error}</p>
      <div className="flex gap-3 justify-center">
        <button onClick={verify} className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700">
          Try Again
        </button>
        {order?._id && order?.status === "pending" && order?.paymentStatus !== "paid" && (
          <Link href={`/payment/fail?orderId=${encodeURIComponent(order._id)}`} className="px-6 py-3 rounded-lg border border-red-200 text-red-700 font-medium hover:bg-red-50">
            Cancel unpaid checkout
          </Link>
        )}
        <Link href="/dashboard/user/orders" className="px-6 py-3 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-100">
          View Orders
        </Link>
      </div>
    </div>
  );
}

export default function PaymentSuccess() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}