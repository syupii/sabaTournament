import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "VALORANT Tournament Manager",
  description: "VALORANT 大会の参加者管理とチーム分けツール",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body className="min-h-screen bg-valorant-dark text-valorant-light antialiased">
        {children}
      </body>
    </html>
  );
}
