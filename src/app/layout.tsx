import type { Metadata } from "next";
import { Suspense } from "react";
import { Plus_Jakarta_Sans, Fraunces, Geist_Mono } from "next/font/google";
import { CartProvider } from "@/components/CartProvider";
import { CartDrawer } from "@/components/CartDrawer";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Paila — Everyday Goods from Nepal",
  description:
    "Small-batch waxed canvas carry, Himalayan Arabica coffee, stoneware, and lokta homeware crafted in Nepal. Secure checkout powered by eSewa.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${fraunces.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <CartProvider>
          <Suspense fallback={null}>{children}</Suspense>
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
