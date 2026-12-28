"use client";

import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12">
      <article className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-xl p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Terms of Service</h1>
        <div className="space-y-5 text-gray-600 leading-relaxed">
          <p>GreenBasket provides a marketplace for users to list, discover, and purchase products. Users are responsible for the accuracy of listings and compliance with applicable laws.</p>
          <p>Payments are processed through Stripe. GreenBasket does not store card information. Sellers must fulfill orders accurately and buyers must provide a valid shipping address.</p>
          <p>Accounts may be suspended for fraudulent activity, banned items, abusive behavior, or violations of community rules.</p>
        </div>
        <Link href="/" className="inline-block mt-8 text-green-600 font-medium hover:underline">
          Return to Home
        </Link>
      </article>
    </div>
  );
}
