import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import CartSidebar from "@/components/CartSidebar";
import { AuthProvider } from "@/contexts/AuthContext";
import QueryProvider from "@/providers/QueryProvider";
import "@/lib/amplify-client-config";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "iwishBag - Premium E-commerce Platform",
  description: "Discover amazing products with fast delivery and excellent customer service. Shop electronics, fashion, lifestyle products and more at iwishBag.",
  keywords: "e-commerce, online shopping, electronics, fashion, premium products, iwishBag",
  authors: [{ name: "iwishBag Team" }],
  openGraph: {
    title: "iwishBag - Premium E-commerce Platform", 
    description: "Discover amazing products with fast delivery and excellent customer service.",
    url: "https://iwishbag.store",
    siteName: "iwishBag",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "iwishBag - Premium E-commerce Platform",
    description: "Discover amazing products with fast delivery and excellent customer service.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <QueryProvider>
          <AuthProvider>
            {children}
            <CartSidebar />
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
