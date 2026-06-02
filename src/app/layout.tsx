import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StellarPay Lite — Send XLM on Stellar Testnet",
  description:
    "Minimal Stellar testnet payment dApp: connect Freighter, view your XLM balance, send a payment, and view recent activity.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-bg text-fg">{children}</body>
    </html>
  );
}
