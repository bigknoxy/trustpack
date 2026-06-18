import Link from "next/link"

export default function WhyPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center px-4 py-16">
      {/* Hero */}
      <div className="w-full max-w-2xl text-center">
        <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-700">
          <span className="h-2 w-2 rounded-full bg-green-500" />
          Why TrustPack exists
        </div>

        <h1 className="mb-4 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          Security reviews shouldn&apos;t slow down your deals.
        </h1>

        <p className="mx-auto mb-10 max-w-lg text-lg text-gray-600">
          Enterprise buyers ask hard questions. TrustPack gives you simple answers before they even ask.
        </p>
      </div>

      {/* Content Card */}
      <div className="w-full max-w-lg space-y-8">
        {/* The Problem */}
        <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold text-gray-900">
            The Problem
          </h2>
          <p className="text-sm text-gray-600">
            When enterprise prospects evaluate your SaaS, security questionnaires and penetration tests can delay deals by weeks. Most founders don&apos;t have dedicated security teams, but they still need to prove their API is safe to integrate.
          </p>
        </div>

        {/* The Solution */}
        <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold text-gray-900">
            The TrustPack Solution
          </h2>
          <p className="text-sm text-gray-600">
            One automated scan reveals public-facing gaps in minutes, not weeks. Get a clean PDF report you can attach to RFPs and share with prospects. No enterprise overhead, no waiting for security consultants.
          </p>
        </div>

        {/* Why It Works */}
        <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold text-gray-900">
            Why It Works
          </h2>
          <ul className="space-y-3 text-sm text-gray-600">
            <li className="flex items-start gap-2">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                1
              </span>
              <span>Weekly scans catch issues before prospects do.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                2
              </span>
              <span>Simple reports mean faster deal cycles.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                3
              </span>
              <span>Subscription pricing fits any startup budget.</span>
            </li>
          </ul>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link
            href="/"
            className="inline-flex w-full cursor-pointer items-center justify-center rounded-lg bg-brand-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:ring-2 focus:ring-brand-500/20 focus:outline-none"
          >
            Run your free scan
          </Link>
        </div>
      </div>

      <footer className="mt-16 text-center text-sm text-gray-400">
        &copy; {new Date().getFullYear()} TrustPack. All rights reserved.
      </footer>
    </main>
  )
}