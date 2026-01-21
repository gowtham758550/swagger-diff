import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Analytics } from '@vercel/analytics/next';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Swagger Diff Tool | Compare OpenAPI Specifications",
  description: "Free online tool to compare two Swagger/OpenAPI files. Identify added, removed, and modified endpoints for performance testing and API versioning.",
  keywords: ["Swagger Diff", "OpenAPI Diff", "Compare Swagger", "API Diff Tool", "Swagger Comparison", "OpenAPI Comparison", "Performance Testing", "API Versioning"],
  openGraph: {
    title: "Swagger Diff Tool - Compare OpenAPI Specs",
    description: "Identify breaking changes and new endpoints in your API specifications instantly.",
    type: "website",
    locale: "en_US",
    siteName: "Swagger Diff Tool"
  },
  twitter: {
    card: "summary_large_image",
    title: "Swagger Diff Tool",
    description: "Compare Swagger/OpenAPI files instantly.",
  },
  robots: {
    index: true,
    follow: true,
  }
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
        {children}
        <Analytics />
      </body>
    </html>
  );
}
