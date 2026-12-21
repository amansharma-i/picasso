import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Instrument_Serif, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { AmbientBackground } from "@/components/AmbientBackground";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getCapabilities } from "@/lib/env";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Picasso — AI Narrative & Interactive Story Studio",
    template: "%s · Picasso",
  },
  description:
    "Combine your imagination with AI to craft bespoke multi-chapter stories, branching paths, remixes, and exportable literary worlds.",
  keywords: [
    "AI story generator",
    "interactive fiction",
    "creative writing studio",
    "branching stories",
    "Gemini AI",
  ],
};

export const viewport: Viewport = {
  themeColor: "#07060b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const capabilities = getCapabilities();

  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased selection:bg-amber-500/30 selection:text-amber-50">
        <Providers>
          <AmbientBackground />
          <div className="relative z-10 flex min-h-screen flex-col">
            <Suspense
              fallback={
                <header className="no-print sticky top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
                  <div className="glass-panel mx-auto h-14 max-w-7xl rounded-2xl" />
                </header>
              }
            >
              <Navbar capabilities={capabilities} />
            </Suspense>
            <main className="flex-1">{children}</main>
            <Footer capabilities={capabilities} />
          </div>
        </Providers>
      </body>
    </html>
  );
}
