import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/Providers";
import { Suspense } from "react";
import { Navbar, NavbarFallback } from "@/components/layout/Navbar";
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
  title: "Cholo — Car & Bike Rental",
  description: "Rent a car or bike near you, book by date and pay online.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-gray-50 text-gray-900">
        {/* TanStack Query for server data, and useAuth() for "who is logged in?" */}
        <Providers>
          {/* The Navbar reads the current URL (usePathname) to highlight the active link.
              On dynamic pages like /vehicles/[id] the URL is only known at request time,
              so the logo-only fallback is prerendered and the full Navbar streams in. */}
          <Suspense fallback={<NavbarFallback />}>
            <Navbar />
          </Suspense>
          <div className="flex flex-1 flex-col">{children}</div>
        </Providers>
      </body>
    </html>
  );
}
