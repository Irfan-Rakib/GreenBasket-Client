"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import Link from "next/link";
import { CreditCard, ArrowLeft, Package, Shield, Truck } from "lucide-react";

export const dynamic = "force-dynamic";

export default function Checkout() {
  const router = useRouter();
  const [listingId, setListingId] = useState("");
  const [listing, setListing] = useState(null);
  const [orderId, setOrderId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setListingId(params.get("listingId") || "");
  }, []);

  useEffect(() => {
    if (listingId) {
      apiFetch(`/api/listings/${listingId}`).then((d) => {
        setListing(d.data);
        setLoading(false);
      }).catch(() => setLoading(false));
    }
  }, [listingId]);

  const handleBuyNow = async (e) => {
    e.preventDefault();
    if (listing.status !== "approved") {
      setError("This listing is no longer available for purchase.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      let currentOrderId = orderId;
      if (!currentOrderId) {
        const order = await apiFetch("/api/orders/", {
          method: "POST",
          body: JSON.stringify({
            listingId,
            shippingAddress: {
              name: e.target.elements.name.value,
              phone: e.target.elements.phone.value,
              street: e.target.elements.street.value,
              city: e.target.elements.city.value,
              zip: e.target.elements.zip.value,
            },
          }),
        });
        currentOrderId = order.data._id;
        setOrderId(currentOrderId);
      }
      const checkout = await apiFetch("/api/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ orderId: currentOrderId }),
      });
      window.location.href = checkout.data.url;
    } catch (err) {
      setError(err.data?.message || "Checkout failed. You can retry payment.");
      setLoading(false);
    }
  };

  if (loading || !listing) return (
    <div className="min-h-screen flex items-center justify-center py-20">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-2 mb-6">
          <Link href={`/listing/${listingId}`} className="text-sm text-green-600 hover:underline flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" /> Back
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Checkout</h1>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="grid lg:grid-cols-2 gap-8">
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h2>
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-100 mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                    {(listing.images && listing.images.length > 0) ? (
                      <img src={listing.images[0]} alt={listing.title} className="w-full h-full object-cover rounded-lg" />
                    ) : (
                      <span className="text-gray-400 text-xs">No Image</span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{listing.title}</h3>
                    <p className="text-sm text-gray-500">{listing.condition}</p>
                  </div>
                </div>
                <div className="flex justify-between text-lg font-bold">
                  <span className="text-gray-900">Total</span>
                  <span className="text-gray-900">${listing.price}</span>
                </div>
              </div>
              <p className="text-sm text-gray-500 mb-4">Secure payment powered by Stripe.</p>
              <div className="flex items-center gap-2 text-sm">
                <Shield className="w-4 h-4 text-green-600" />
                <span>Your payment is encrypted and secure.</span>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Shipping Information</h2>
              <form onSubmit={handleBuyNow} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Street Address</label>
                  <input
                    type="text"
                    name="street"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                    <input type="text" name="city" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">ZIP Code</label>
                    <input type="text" name="zip" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none" />
                  </div>
                </div>
                {error && (
                  <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm border border-red-100">{error}</div>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-lg font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-70 transition-colors flex items-center justify-center gap-2"
                >
                  {loading ? "Processing..." : <><CreditCard className="w-4 h-4" /> {orderId ? "Retry Payment" : "Proceed to Stripe Payment"}</>}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
