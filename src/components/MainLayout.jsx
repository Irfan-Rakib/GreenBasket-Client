import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AIAssistantWidget from "@/components/AIAssistantWidget";

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--gb-surface)]">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <AIAssistantWidget />
    </div>
  );
}
