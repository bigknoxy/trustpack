import type { Metadata } from "next"
import { Inter } from "next/font/google"
import Link from "next/link"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "TrustPack — API Security for SaaS Founders",
  description:
    "One scan. Know if your API is safe to ship. TrustPack gives SaaS founders instant API security audits without the enterprise overhead.",
  openGraph: {
    title: "TrustPack — API Security for SaaS Founders",
    description:
      "One scan. Know if your API is safe to ship. TrustPack gives SaaS founders instant API security audits without the enterprise overhead.",
    type: "website",
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased text-gray-900`}>
        {/* Navigation */}
        <nav className="border-b border-gray-200 bg-white/80 backdrop-blur-sm">
          <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
            <Link href="/" className="text-lg font-bold text-gray-900">
              TrustPack
            </Link>
            <div className="flex items-center gap-6 text-sm">
              <Link href="/why" className="text-gray-600 hover:text-brand-600 transition">
                Why TrustPack
              </Link>
              <Link href="/contact" className="text-gray-600 hover:text-brand-600 transition">
                Contact
              </Link>
            </div>
          </div>
        </nav>
        {children}
      </body>
    </html>
  )
}
