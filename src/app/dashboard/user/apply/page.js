"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Building2, Mail, Phone, MapPin, Shield } from "lucide-react";

export default function SellerApplicationStatus() {
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/seller-applications/me").then((d) => {
      setApp(d.data || null);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>
  );

  const statusColor = {
    pending: "bg-yellow-100 text-yellow-700",
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Seller Application</h1>
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8 text-center">
          {!app ? (
            <>
              <Shield className="w-16 h-16 text-gray-300 mx-auto mb-6" />
              <h2 className="text-xl font-bold text-gray-900 mb-2">No Application</h2>
              <p className="text-gray-500 mb-6">You haven&apos;t applied to become a seller yet.</p>
              <Link href="/become-seller" className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700">Apply Now</Link>
            </>
          ) : (
            <>
              <div className={`w-12 h-12 rounded-full ${statusColor[app.status]} flex items-center justify-center mx-auto mb-6 text-white font-bold`}>
                {app.status.charAt(0).toUpperCase()}
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Application Status</h2>
              <span className={`px-4 py-1.5 rounded-full text-sm font-medium ${statusColor[app.status]}`}>
                {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
              </span>
              {app.reviewedAt && (
                <p className="text-gray-500 text-sm mt-4">Reviewed on {new Date(app.reviewedAt).toLocaleDateString()}</p>
              )}
              {app.status === "rejected" && (
                <p className="text-gray-500 text-sm mt-4">You can apply again if your situation changes.</p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
