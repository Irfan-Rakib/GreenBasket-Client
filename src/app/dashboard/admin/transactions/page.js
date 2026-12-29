"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import Link from "next/link";
import { formatTaka } from "@/lib/currency";

export default function AdminTransactions() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    apiFetch("/api/admin/transactions")
      .then((d) => {
        setPayments(d.data || []);
      })
      .catch((err) => setError(err.data?.message || "Transactions could not be loaded."))
      .finally(() => setLoading(false));
  }, [reload]);

  const paymentStatus = (payment) => {
    const status = payment.status !== "pending"
      ? payment.status
      : payment.order?.paymentStatus || payment.status;
    return status === "pending" ? "unpaid" : status;
  };
  const visiblePayments = payments.filter((payment) =>
    !paymentFilter || paymentStatus(payment) === paymentFilter
  );

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Manage Transactions</h1>
          <Link href="/dashboard/admin" className="text-sm text-green-600 hover:underline">← Back</Link>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <label className="grid gap-1 text-sm font-medium text-gray-700">
            Payment status
            <select value={paymentFilter} onChange={(event) => setPaymentFilter(event.target.value)} className="min-w-48 rounded-lg border border-gray-300 bg-white px-3 py-2">
              <option value="">All transactions</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
              <option value="failed">Failed</option>
              <option value="cancelled">Cancelled</option>
              <option value="refunded">Refunded</option>
            </select>
          </label>
          <button type="button" onClick={() => {
            setLoading(true);
            setError("");
            setReload((current) => current + 1);
          }} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-white">
            Refresh transactions
          </button>
        </div>
        {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Transaction</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Order</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Buyer</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Seller</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Amount</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Method</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Status</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {visiblePayments.map((p) => (
                  <tr key={p._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-gray-700">{p.transactionId || "—"}</td>
                    <td className="px-4 py-3 text-gray-900 font-medium">#{p.order?._id?.toString().slice(-6) || p.orderId?.slice(-6)}</td>
                    <td className="px-4 py-3 text-gray-700">{p.buyer?.name || p.buyer?._id || "Unknown"}</td>
                    <td className="px-4 py-3 text-gray-700">{p.seller?.name || p.seller?._id || "Unknown"}</td>
                    <td className="px-4 py-3 text-gray-900 font-medium">{formatTaka(p.amount)}</td>
                    <td className="px-4 py-3 text-gray-700">{p.method === "stripe" ? "Stripe" : p.method}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${paymentStatus(p) === "paid" ? "bg-green-100 text-green-700" : paymentStatus(p) === "unpaid" ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"}`}>
                        {paymentStatus(p)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "—"}</td>
                  </tr>
                ))}
                {visiblePayments.length === 0 && (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">{paymentFilter ? `No ${paymentFilter} transactions found.` : "No payment transactions yet."}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}