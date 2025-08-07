import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import CartSidebar from "@/components/CartSidebar";
import PWAInstaller from "@/components/PWAInstaller";
import { AuthProvider } from "@/contexts/AuthContext";
import QueryProvider from "@/providers/QueryProvider";
// import "@/lib/amplify-client-config"; // Temporarily disabled

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: 'swap',
  preload: true,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: 'swap',
  preload: true,
});

export const metadata: Metadata = {
  title: {
    default: "iwishBag - International Shopping Platform",
    template: "%s | iwishBag"
  },
  description: "Your gateway to international shopping - Amazon, Flipkart, eBay, Alibaba and more. Shop globally, deliver locally with competitive pricing and fast shipping.",
  keywords: [
    "international shopping",
    "global e-commerce", 
    "amazon international",
    "alibaba shopping",
    "cross-border shopping",
    "worldwide delivery",
    "international marketplace",
    "global products",
    "iwishBag"
  ].join(", "),
  authors: [{ name: "iwishBag Team", url: "https://iwishbag.store" }],
  creator: "iwishBag",
  publisher: "iwishBag Store",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL("https://iwishbag.store"),
  alternates: {
    canonical: "/",
    languages: {
      "en-US": "/en-US",
      "en-IN": "/en-IN"
    }
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://iwishbag.store",
    siteName: "iwishBag Store",
    title: "iwishBag - International Shopping Platform",
    description: "Your gateway to international shopping - Amazon, Flipkart, eBay, Alibaba and more. Shop globally, deliver locally.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "iwishBag - International Shopping Platform"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    site: "@iwishbag",
    creator: "@iwishbag",
    title: "iwishBag - International Shopping Platform",
    description: "Your gateway to international shopping - Amazon, Flipkart, eBay, Alibaba and more.",
    images: ["/og-image.jpg"]
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1
    }
  },
  icons: {
    icon: [
      { url: "/icon.svg", sizes: "any", type: "image/svg+xml" }
    ],
    other: [
      { rel: "mask-icon", url: "/icon.svg", color: "#3b82f6" }
    ]
  },
  manifest: "/manifest.json",
  verification: {
    google: "your-google-verification-code",
    yandex: "your-yandex-verification-code",
    yahoo: "your-yahoo-verification-code"
  },
  category: "shopping"
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1f2937" }
  ]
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
            <PWAInstaller />
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
