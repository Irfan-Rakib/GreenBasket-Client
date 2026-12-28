"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { CheckCircle2, AlertCircle } from "lucide-react";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await apiFetch("/api/contact", {
        method: "POST",
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
        }),
      });
      setSent(true);
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      setError(err.data?.message || err.message || "Failed to send your message.");
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center">
        <div className="bg-white rounded-2xl border border-[#dce6de] p-10">
          <div className="w-12 h-12 bg-[#ebf5ee] rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-6 h-6 text-[#14532d]" />
          </div>
          <h1 className="text-2xl font-bold text-[#112118] mb-2">Message sent</h1>
          <p className="text-sm text-[#52645a] mb-6">
            We received your inquiry and will follow up at the email address you provided.
          </p>
          <button
            type="button"
            onClick={() => setSent(false)}
            className="px-5 py-2.5 bg-[#14532d] text-white rounded-lg text-sm font-semibold hover:bg-[#166534]"
          >
            Send another message
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#112118]">Contact us</h1>
        <p className="text-sm text-[#52645a] mt-1">
          Questions about an order, store application, or product? Send us a message.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-2xl border border-[#dce6de] space-y-5"
      >
        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="contact-name" className="block text-sm font-medium text-[#112118] mb-1.5">
              Name
            </label>
            <input
              id="contact-name"
              type="text"
              required
              value={form.name}
              onChange={handleChange("name")}
              className="w-full px-3.5 py-2.5 bg-[#f7f9f7] border border-[#dce6de] rounded-lg text-sm text-[#112118] focus:bg-white focus:border-[#15803d] focus:ring-2 focus:ring-[#15803d]/15 outline-none"
            />
          </div>
          <div>
            <label htmlFor="contact-email" className="block text-sm font-medium text-[#112118] mb-1.5">
              Email
            </label>
            <input
              id="contact-email"
              type="email"
              required
              value={form.email}
              onChange={handleChange("email")}
              className="w-full px-3.5 py-2.5 bg-[#f7f9f7] border border-[#dce6de] rounded-lg text-sm text-[#112118] focus:bg-white focus:border-[#15803d] focus:ring-2 focus:ring-[#15803d]/15 outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="contact-subject" className="block text-sm font-medium text-[#112118] mb-1.5">
            Subject
          </label>
          <input
            id="contact-subject"
            type="text"
            value={form.subject}
            onChange={handleChange("subject")}
            placeholder="How can we help?"
            className="w-full px-3.5 py-2.5 bg-[#f7f9f7] border border-[#dce6de] rounded-lg text-sm text-[#112118] placeholder:text-[#6f8277] focus:bg-white focus:border-[#15803d] focus:ring-2 focus:ring-[#15803d]/15 outline-none"
          />
        </div>

        <div>
          <label htmlFor="contact-message" className="block text-sm font-medium text-[#112118] mb-1.5">
            Message
          </label>
          <textarea
            id="contact-message"
            required
            rows={4}
            value={form.message}
            onChange={handleChange("message")}
            className="w-full px-3.5 py-2.5 bg-[#f7f9f7] border border-[#dce6de] rounded-lg text-sm text-[#112118] focus:bg-white focus:border-[#15803d] focus:ring-2 focus:ring-[#15803d]/15 outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 rounded-lg font-semibold text-sm text-white bg-[#14532d] hover:bg-[#166534] disabled:opacity-60 transition-colors"
        >
          {submitting ? "Sending..." : "Send message"}
        </button>
      </form>
    </div>
  );
}
