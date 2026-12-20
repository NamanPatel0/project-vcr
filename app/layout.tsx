import type { Metadata } from "next";
import { Caveat, Geist } from "next/font/google";
import "./globals.css";

import Cursor from "@/components/shared/Cursor";
import { RedTransitionProvider } from "@/components/shared/RedTransition";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
});

const siteDescription =
  "idk description lol — Naman Patel's corner of the internet: a phone you can actually poke at, some stuff he made, and a bio that overshares.";

export const metadata: Metadata = {
  title: {
    default: "bullshi — Naman Patel",
    template: "%s · bullshi",
  },
  description: siteDescription,
  applicationName: "bullshi",
  authors: [{ name: "Naman Patel" }],
  creator: "Naman Patel",
  keywords: ["Naman Patel", "bullshi", "designer", "developer", "portfolio"],
  openGraph: {
    type: "website",
    siteName: "bullshi",
    title: "bullshi — Naman Patel",
    description: siteDescription,
  },
  twitter: {
    card: "summary",
    title: "bullshi — Naman Patel",
    description: siteDescription,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${caveat.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <RedTransitionProvider>
          <Cursor />
          {children}
        </RedTransitionProvider>
      </body>
    </html>
  );
}