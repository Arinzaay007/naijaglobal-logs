import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { AuthProvider } from "@/lib/auth-context";

const body = localFont({
  src: "./fonts/manrope-var.woff2",
  variable: "--font-body",
});

const display = localFont({
  src: "./fonts/bricolage-var.woff2",
  variable: "--font-display",
});

const accent = localFont({
  src: "./fonts/instrument-serif-italic.woff2",
  variable: "--font-accent",
  weight: "400",
  style: "italic",
});

export const metadata: Metadata = {
  title: "Naijaglobal Logs — E Dey For Here",
  description:
    "Nigeria's social account marketplace. Get quality Facebook, Instagram, LinkedIn, TikTok, X and Snapchat accounts with fast delivery and real human support.",
  openGraph: {
    title: "Naijaglobal Logs — E Dey For Here",
    description:
      "Nigeria's social account marketplace. Quality social media accounts with fast delivery.",
    url: "https://naijaglobal-logs.vercel.app",
    siteName: "Naijaglobal Logs",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${body.variable} ${display.variable} ${accent.variable}`}
    >
      <body className={`${body.className} min-h-screen flex flex-col`}>
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <WhatsAppButton />
        </AuthProvider>
      </body>
    </html>
  );
}
