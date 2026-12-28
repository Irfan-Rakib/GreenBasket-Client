import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

export const metadata = {
  title: "GreenBasket - Smart Grocery Marketplace",
  description: "Buy and sell groceries and household items online.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
