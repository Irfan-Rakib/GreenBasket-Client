import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import MainLayout from "@/components/MainLayout";
import "./globals.css";

export const metadata = {
  title: "GreenBasket — Good food, from good neighbors",
  description: "Shop fresh groceries from neighborhood stores and have them delivered to your door.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[var(--gb-surface)] text-[var(--gb-ink)] font-sans">
        <AuthProvider>
          <CartProvider>
            <MainLayout>{children}</MainLayout>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
