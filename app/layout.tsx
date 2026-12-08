import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  applicationName: "NiyamSetu AI",
  title: "NiyamSetu AI — Maharashtra MSME Compliance Co-Pilot",
  description:
    "Deterministic compliance threshold engine, Growth Cliff simulator, circular impact triage, and multilingual statutory draft generator for Maharashtra MSME manufacturing workshops.",
};

/**
 * Root Next.js App Router layout defining typography fonts, light-mode slate shell, and metadata.
 *
 * @param props - Route layout children provided by Next.js.
 * @returns Root HTML document wrapper.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
