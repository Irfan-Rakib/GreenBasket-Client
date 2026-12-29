"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

export default function AIAssistantChat({ compact = false, onClose }) {
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "হ্যালো! যেকোনো বিষয়ে প্রশ্ন করুন—GreenBasket বা অন্য কিছু।",
    },
  ]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const text = input.trim();

    if (!text || isLoading) return;

    const nextMessages = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(
          data.message || data.error || "দুঃখিত, request সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।",
        );
      }

      if (!response.headers.get("content-type")?.includes("text/event-stream")) {
        const data = await response.json().catch(() => ({}));
        const reply = data.data?.reply || data.reply;
        if (typeof reply !== "string" || !reply.trim()) {
          throw new Error("দুঃখিত, assistant কোনো উত্তর দেয়নি। আবার চেষ্টা করুন।");
        }
        setMessages((previous) => [
          ...previous,
          { role: "assistant", content: reply },
        ]);
      } else {
        const reader = response.body?.getReader();
        if (!reader) throw new Error("Assistant response stream is unavailable.");

        let buffer = "";
        let reply = "";
        const decoder = new TextDecoder();
        setMessages((previous) => [...previous, { role: "assistant", content: "" }]);

        const processFrame = (frame) => {
          const dataLine = frame
            .split(/\r?\n/)
            .find((line) => line.startsWith("data:"));
          if (!dataLine) return false;

          const event = JSON.parse(dataLine.slice(5).trim());
          if (event.error) throw new Error(event.error);
          if (typeof event.text === "string") {
            reply += event.text;
            setMessages((previous) => [
              ...previous.slice(0, -1),
              { role: "assistant", content: reply },
            ]);
          }
          return event.done === true;
        };

        let finished = false;
        while (!finished) {
          const { value, done } = await reader.read();
          buffer += decoder.decode(value, { stream: !done });
          buffer = buffer.replace(/\r\n/g, "\n");

          let separator = buffer.indexOf("\n\n");
          while (separator !== -1) {
            const frame = buffer.slice(0, separator);
            buffer = buffer.slice(separator + 2);
            if (processFrame(frame)) {
              finished = true;
              break;
            }
            separator = buffer.indexOf("\n\n");
          }

          if (done) {
            if (buffer.trim()) processFrame(buffer);
            finished = true;
          }
        }

        if (!reply.trim()) {
          const fallback = "দুঃখিত, assistant কোনো উত্তর দেয়নি। আবার চেষ্টা করুন।";
          setMessages((previous) => [
            ...previous.slice(0, -1),
            { role: "assistant", content: fallback },
          ]);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "দুঃখিত, request পাঠানো যায়নি। আবার চেষ্টা করুন।",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section
      className={`flex min-h-0 flex-col overflow-hidden bg-white ${
        compact
          ? "h-full rounded-2xl"
          : "h-[min(680px,calc(100vh-14rem))] min-h-[420px] rounded-2xl border border-[#dce6de] shadow-sm"
      }`}
    >
      <div className="flex items-center justify-between bg-[#14532d] px-5 py-4 text-white">
        <div>
          <h2 className="font-semibold">Website Assistant</h2>
          <p className="text-sm text-[#d8e7c8]">Ask us anything</p>
        </div>
        {compact && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close assistant"
            className="rounded-full p-2 text-white hover:bg-white/10 focus-visible:outline-white"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div
        role="log"
        aria-live="polite"
        aria-label="Assistant conversation"
        className="flex-1 space-y-3 overflow-y-auto bg-[#f7f9f7] p-4 sm:p-5"
      >
        {messages.map((message, index) => (
          <div
            key={`${message.role}-${index}`}
            className={`max-w-[85%] whitespace-pre-wrap rounded-xl border px-4 py-3 text-sm leading-relaxed ${
              message.role === "user"
                ? "ml-auto border-[#14532d] bg-[#14532d] text-white"
                : "border-[#dce6de] bg-white text-[#112118]"
            }`}
          >
            {message.content}
          </div>
        ))}

        {isLoading && (
          <p role="status" className="text-sm text-[#52645a]">
            উত্তর তৈরি হচ্ছে...
          </p>
        )}

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            {error}
          </p>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 border-t border-[#dce6de] bg-white p-3 sm:p-4">
        <input
          value={input}
          maxLength={2000}
          onChange={(event) => setInput(event.target.value)}
          placeholder="আপনার প্রশ্ন লিখুন..."
          aria-label="আপনার প্রশ্ন লিখুন"
          className="min-w-0 flex-1 rounded-lg border border-[#cbd5cb] px-3 py-2 text-sm text-[#112118] outline-none placeholder:text-[#6f8277] focus:border-[#15803d] focus:ring-2 focus:ring-[#15803d]/20"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="rounded-lg bg-[#14532d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#166534] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? "Sending..." : "Send"}
        </button>
      </form>
    </section>
  );
}
