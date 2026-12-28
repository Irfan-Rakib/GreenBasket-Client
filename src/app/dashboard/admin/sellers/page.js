"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import Link from "next/link";
import { Building2, Shield, Clock } from "lucide-react";

export default function AdminSellers() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/admin/applications")
      .then((d) => {
        setApps(d.data.applications || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const reviewApp = async (id, status) => {
    await apiFetch(`/api/admin/applications/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    window.location.reload();
  };

  const statusColor = {
    pending: "bg-yellow-100 text-yellow-700",
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Manage Sellers</h1>
          <Link href="/dashboard/admin" className="text-sm text-green-600 hover:underline">← Back</Link>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Applicant</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Business</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Status</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Applied At</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {(apps || []).map((app) => (
                  <tr key={app._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="text-gray-900 font-medium">{app.user?.name || "Unknown user"}</p>
                      <p className="text-xs text-gray-500">{app.user?.email || ""}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      <p className="font-medium">{app.businessName}</p>
                      <p className="text-xs text-gray-500">{app.businessDescription}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${statusColor[app.status] || "bg-gray-100 text-gray-700"}`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{new Date(app.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      {app.status === "pending" && (
                        <>
                          <button onClick={() => reviewApp(app._id, "approved")} className="mr-2 text-xs px-3 py-1 rounded bg-green-600 text-white hover:bg-green-700">Approve</button>
                          <button onClick={() => reviewApp(app._id, "rejected")} className="text-xs px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700">Reject</button>
                        </>
                      )}
                      {app.status !== "pending" && (
                        <span className="text-xs text-gray-500">Reviewed</span>
                      )}
                    </td>
                  </tr>
                ))}
                {(apps || []).length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">No seller applications.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}