"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { CheckCircle, ArrowRight, CreditCard } from "lucide-react";

export default function PaymentSuccess() {
  const router = useRouter();
  const [sessionId, setSessionId] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSessionId(params.get("session_id") || "");
  }, []);

  const [verified, setVerified] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const verify = async () => {
      try {
        await apiFetch("/api/payments/verify", {
          method: "POST",
          body: JSON.stringify({ sessionId }),
        });
        setVerified(true);
      } catch (err) {
        setError(err.data?.message || "Verification failed");
      } finally {
        setVerifying(false);
      }
    };
    verify();
  }, [sessionId]);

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
        <p className="text-gray-500 mb-8">Your order has been confirmed. Thank you for shopping with GreenBasket.</p>
        <Link href="/dashboard/user/orders" className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 flex items-center gap-2">
          <ArrowRight className="w-4 h-4" /> View Orders
        </Link>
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
    <Link href="/dashboard/user/orders" className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700">
      View Orders
    </Link>
  </div>
  );
}
