"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Bot, Send, Package, MapPin } from "lucide-react";
import Image from "next/image";

const suggestedPrompts = [
  "What fresh fruit is in stock?",
  "Find pantry staples under $10",
  "Ideas for a simple weeknight dinner",
  "Show me local bakery products",
];

export default function AIAssistant() {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const nextIdRef = useRef(1);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const nextId = () => {
    const id = nextIdRef.current;
    nextIdRef.current += 1;
    return id;
  };

  const sendMessage = async (text) => {
    const trimmed = (text ?? query).trim();
    if (!trimmed || loading) return;

    const userMsg = { id: nextId(), text: trimmed, sender: "user" };
    setMessages((prev) => [...prev, userMsg]);
    setQuery("");
    setLoading(true);

    try {
      const history = messages
        .filter((message) => message.sender === "user" || message.sender === "bot")
        .slice(-8)
        .map(({ sender, text }) => ({ sender, text }));
      const data = await apiFetch("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message: trimmed, history }),
      });
      setMessages((prev) => [
        ...prev,
        {
          id: nextId(),
          text: data.data?.reply || "I could not answer that question right now.",
          sender: "bot",
          listings: data.data?.listings || [],
        },
      ]);
    } catch (err) {
      const message =
        err.status === 401
        ? "Please sign in first to use the GreenBasket shopping assistant."
          : err.data?.message || "AI assistant is temporarily unavailable. Try again shortly.";
      setMessages((prev) => [
        ...prev,
        { id: nextId(), text: message, sender: "bot", isError: true },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col h-[calc(100vh-11rem)] min-h-[520px] bg-white rounded-2xl border border-[#dce6de] overflow-hidden">
        <div className="bg-[#14532d] px-6 py-4 text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#22c55e] text-[#0f3d21] flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-base">GreenBasket shopping assistant</h1>
              <p className="text-xs text-[#c8e3d1]">
                Grocery ideas, meal plans, quantities, and local product matches.
              </p>
            </div>
          </div>
          <Link
            href="/shop"
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors shrink-0"
          >
            Browse groceries
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#f7f9f7]">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4">
              <div className="w-12 h-12 rounded-xl bg-[#ebf5ee] text-[#14532d] flex items-center justify-center mb-4">
                <Bot className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-[#112118]">
                What are you looking for today?
              </h2>
              <p className="text-sm text-[#52645a] mt-1 max-w-md">
                Ask a grocery question, plan a meal or a week of shopping, or find an in-stock alternative.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2 max-w-lg">
                {suggestedPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="px-3.5 py-2 rounded-lg bg-white border border-[#dce6de] hover:border-[#15803d] text-xs font-medium text-[#112118] transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-[#14532d] text-white"
                      : msg.isError
                        ? "bg-amber-50 border border-amber-200 text-amber-900"
                        : "bg-white border border-[#dce6de] text-[#112118]"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  {msg.listings && msg.listings.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-[#edf2ee] grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {msg.listings.slice(0, 6).map((item) => (
                        <Link
                          key={item._id}
                          href={`/product/${item._id}`}
                          className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#f7f9f7] border border-[#dce6de] hover:border-[#15803d] transition-colors"
                        >
                          <div className="w-10 h-10 rounded-md bg-white border border-[#dce6de] flex items-center justify-center text-[#7d9185] shrink-0 overflow-hidden">
                            {item.images?.[0] ? (
                              <Image
                                src={item.images[0]}
                                alt={item.title}
                                fill
                                unoptimized
                                sizes="40px"
                                className="object-cover"
                              />
                            ) : (
                              <Package className="w-4 h-4" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-[#112118] truncate">
                              {item.title}
                            </p>
                            <p className="text-xs font-bold text-[#14532d]">
                              ${item.discountPrice || item.price} / {item.unit || "each"}
                            </p>
                            <p className="text-[11px] text-[#52645a] flex items-center gap-1 truncate mt-0.5">
                              <MapPin className="w-3 h-3 shrink-0" />
                              {item.store?.name || item.location || "Local store"}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex justify-start">
              <div className="px-4 py-3 rounded-xl bg-white border border-[#dce6de] text-sm text-[#52645a] flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#15803d] animate-bounce" />
                Preparing a grocery answer...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleSubmit} className="p-4 border-t border-[#dce6de] bg-white">
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={500}
              placeholder="Ask about ingredients, quantities, meals, or groceries"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 px-4 py-2.5 bg-[#f7f9f7] border border-[#dce6de] rounded-lg text-sm text-[#112118] placeholder:text-[#6f8277] focus:bg-white focus:border-[#15803d] focus:ring-2 focus:ring-[#15803d]/15 outline-none"
            />
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="px-5 py-2.5 bg-[#14532d] hover:bg-[#166534] text-white rounded-lg text-sm font-semibold disabled:opacity-50 flex items-center gap-1.5 transition-colors"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
