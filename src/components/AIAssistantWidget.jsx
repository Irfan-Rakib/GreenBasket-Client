"use client";

import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import AIAssistantChat from "@/components/AIAssistantChat";

export default function AIAssistantWidget() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;

    const closeOnEscape = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

  return (
    <div className="fixed bottom-5 right-4 z-[60] sm:bottom-6 sm:right-6">
      <section
        id="greenbasket-assistant-popup"
        role="dialog"
        aria-label="GreenBasket Assistant"
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`absolute bottom-[4.5rem] right-0 h-[min(36rem,calc(100dvh-7rem))] w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#dce6de] bg-white shadow-xl transition duration-150 ease-out motion-reduce:transition-none ${
          isOpen
            ? "visible translate-y-0 opacity-100"
            : "invisible pointer-events-none translate-y-2 opacity-0"
        }`}
      >
        <AIAssistantChat compact onClose={() => setIsOpen(false)} />
      </section>

      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="greenbasket-assistant-popup"
        aria-label={isOpen ? "Close GreenBasket Assistant" : "Open GreenBasket Assistant"}
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-14 items-center gap-2 rounded-full bg-[#14532d] px-5 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-[#166534] focus-visible:outline-offset-4 max-sm:w-14 max-sm:justify-center max-sm:px-0"
      >
        <MessageCircle size={20} aria-hidden="true" />
        <span className="max-sm:sr-only">Ask GreenBasket</span>
      </button>
    </div>
  );
}
