import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono, Hind_Siliguri } from "next/font/google";
import { Providers } from "@/components/Providers";
import { Suspense } from "react";
import { Navbar, NavbarFallback } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Headings
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

// Bangla text ("চলো"). Only the weights we use, to keep the download small.
const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "Cholo — Car & Bike Rental",
  description: "Rent a car or bike near you, book by date and pay online.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${bricolage.variable} ${hindSiliguri.variable} h-full antialiased`}>
      {/* suppressHydrationWarning: browser extensions (e.g. ColorZilla adds cz-shortcut-listen)
          put their own attributes on <body> before React loads. This ignores attribute
          differences on <body> itself only; mismatches inside the page are still reported. */}
      <body className="flex min-h-full flex-col bg-paper text-gray-900" suppressHydrationWarning>
        {/* TanStack Query for server data, and useAuth() for "who is logged in?" */}
        <Providers>
          {/* The Navbar reads the current URL (usePathname) to highlight the active link.
              On dynamic pages like /vehicles/[id] the URL is only known at request time,
              so the logo-only fallback is prerendered and the full Navbar streams in. */}
          <Suspense fallback={<NavbarFallback />}>
            <Navbar />
          </Suspense>
          <div className="flex flex-1 flex-col">{children}</div>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
