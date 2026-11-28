import type { Metadata } from "next";
import { Caveat, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import Cursor from "@/components/cursor/Cursor";
import PageTransition from "@/components/PageTransition";
import { RedTransitionProvider } from "@/components/RedTransition";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "Naman Patel — Developer & Designer",
  description:
    "Interactive portfolio of Naman Patel — developer and designer building creative digital experiences.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${caveat.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
<RedTransitionProvider>
  
    <Cursor />
    <PageTransition>{children}</PageTransition>
  
</RedTransitionProvider>
      </body>
    </html>
  );
}