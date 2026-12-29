import AIAssistantChat from "@/components/AIAssistantChat";

export default function Chatbot() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-[#112118]">GreenBasket Assistant</h1>
        <p className="mt-1 text-sm text-[#52645a]">
          Ask anything—GreenBasket, groceries, or general questions.
        </p>
      </div>
      <AIAssistantChat />
    </main>
  );
}
