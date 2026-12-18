import type { Metadata } from "next";
import { Caveat, Geist } from "next/font/google";
import "./globals.css";

import Cursor from "@/components/shared/Cursor";
import { RedTransitionProvider } from "@/components/shared/RedTransition";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "block",
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["700"],
  display: "block",
});

export const metadata: Metadata = {
  title: "bullshi",
  description:
    "idk description lol",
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