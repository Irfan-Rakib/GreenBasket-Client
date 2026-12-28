import Link from "next/link";

export default function PaymentCancel() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center py-24 px-4 text-center">
      <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <span className="text-yellow-600 text-2xl">⚠</span>
      </div>
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Cancelled</h1>
      <p className="text-gray-500 mb-8">Your checkout was cancelled. No payment was made.</p>
      <div className="flex gap-3 justify-center">
        <Link href="/browse" className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700">Continue Shopping</Link>
        <Link href="/dashboard/user/orders" className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-100">View Orders</Link>
      </div>
    </div>
  );
}
