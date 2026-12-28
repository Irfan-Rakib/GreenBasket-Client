import Link from "next/link";
import { ShieldCheck, CheckCircle2, CreditCard } from "lucide-react";

const pillars = [
  {
    icon: ShieldCheck,
    title: "Verified sellers",
    desc: "Every seller account is reviewed by platform admins before listing items for sale.",
  },
  {
    icon: CheckCircle2,
    title: "Moderated catalog",
    desc: "Public browse results show only approved, available items so buyers can shop with confidence.",
  },
  {
    icon: CreditCard,
    title: "Server-verified payments",
    desc: "Checkout uses database-derived pricing and server-side Stripe verification without trusting browser redirects.",
  },
];

export default function About() {
  return (
    <div className="max-w-5xl mx-auto py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#112118]">
          About GreenBasket
        </h1>
        <p className="text-[#52645a] text-base leading-relaxed mt-3">
          GreenBasket is a community buy and sell marketplace connecting buyers with verified local sellers. Every workflow—from seller approval to Stripe payment verification—is backed by server-side checks.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-10">
        {pillars.map((item) => (
          <div
            key={item.title}
            className="bg-white p-6 rounded-xl border border-[#dce6de]"
          >
            <div className="w-10 h-10 rounded-lg bg-[#ebf5ee] text-[#14532d] flex items-center justify-center mb-4">
              <item.icon className="w-5 h-5" />
            </div>
            <h2 className="font-semibold text-[#112118] mb-1.5">{item.title}</h2>
            <p className="text-sm text-[#52645a] leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-[#dce6de] p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#112118]">Ready to get started?</h2>
          <p className="text-sm text-[#52645a] mt-1">
            Browse available listings or apply for a verified seller account.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/browse"
            className="px-5 py-2.5 bg-[#14532d] text-white rounded-lg text-sm font-semibold hover:bg-[#166534]"
          >
            Browse listings
          </Link>
          <Link
            href="/contact"
            className="px-5 py-2.5 border border-[#dce6de] text-[#112118] rounded-lg text-sm font-medium hover:bg-[#f7f9f7]"
          >
            Contact us
          </Link>
        </div>
      </div>
    </div>
  );
}
