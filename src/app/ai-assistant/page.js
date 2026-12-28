"use client";

import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";
import { Search, Bot, MessageCircle, ShoppingCart, ArrowRight } from "lucide-react";

export default function AIAssistant() {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    const userMsg = { id: Date.now(), text: query, sender: "user" };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);
    const currentQuery = query;
    setQuery("");
    try {
      const data = await apiFetch(`/api/ai/recommendations?q=${encodeURIComponent(currentQuery)}`);
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, text: data.data.reply || "I couldn't find matching listings.", sender: "bot", listings: data.data.listings || [] },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, text: "AI assistant is temporarily unavailable.", sender: "bot" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto h-[calc(100vh-4rem)] flex flex-col bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden mt-6">
        <div className="bg-green-600 p-4 text-white">
          <h1 className="font-bold text-lg flex items-center gap-2">
            <Bot className="w-5 h-5" /> GreenBasket Assistant
          </h1>
          <p className="text-xs text-green-200 mt-1">Ask me about products, prices, and more.</p>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-3 ${msg.sender === "user" ? "flex-row-reverse" : "flex-row"}`}>
              <div className={`max-w-[80%] p-3 rounded-lg ${msg.sender === "user" ? "bg-green-600 text-white" : "bg-gray-100 text-gray-800"}`}>
                {msg.text}
                {msg.listings && msg.listings.length > 0 && (
                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {msg.listings.slice(0, 6).map((l) => (
                      <div key={l._id} className="bg-white p-1 rounded border border-gray-200 text-center">
                        <p className="text-xs font-bold truncation">{l.title}</p>
                        <p className="text-xs text-gray-600">${l.price}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-3">
              <div className="bg-gray-100 p-3 rounded-lg animate-pulse">...</div>
            </div>
          )}
        </div>
        <form onSubmit={sendMessage} className="p-4 border-t border-gray-200 bg-white">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g., used iPhone under 30000 BDT in Dhaka"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
            />
            <button type="submit" disabled={loading || !query.trim()} className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium disabled:opacity-50 hover:bg-green-700 transition-colors">
              Send
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
