"use client";

import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12">
      <article className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-xl p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Privacy Policy</h1>
        <div className="space-y-5 text-gray-600 leading-relaxed">
          <p>GreenBasket collects account, listing, order, and communication information needed to operate the marketplace.</p>
          <p>We use authentication, database, and payment records to provide account access, seller approval, order management, and fraud prevention.</p>
          <p>Payment card details are handled by Stripe and are not stored by GreenBasket. Users should contact the marketplace administrator to request account-related data changes or removal where applicable.</p>
        </div>
        <Link href="/" className="inline-block mt-8 text-green-600 font-medium hover:underline">
          Return to Home
        </Link>
      </article>
    </div>
  );
}
