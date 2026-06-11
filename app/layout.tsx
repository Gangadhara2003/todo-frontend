import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "DailyDriver — your daily routine, perfected",
  description: "Track LeetCode, learnings, college and custom tasks. Quizzes, summaries, emails.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased grain">{children}</body>
    </html>
  );
}
