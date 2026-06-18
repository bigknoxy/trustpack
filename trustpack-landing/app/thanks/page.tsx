import Link from "next/link"

export default function ThanksPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center px-4 py-16">
      {/* Hero */}
      <div className="w-full max-w-2xl text-center">
        <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-4 py-1.5 text-sm font-medium text-green-700">
          <span className="h-2 w-2 rounded-full bg-green-500" />
          Payment received
        </div>

        <h1 className="mb-4 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          Welcome to TrustPack!
        </h1>

        <p className="mx-auto mb-10 max-w-lg text-lg text-gray-600">
          Your subscription is now active. You&apos;ll receive your first security scan within 24 hours.
        </p>
      </div>

      {/* Card */}
      <div className="w-full max-w-lg">
        <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-brand-50">
            <svg
              className="h-8 w-8 text-brand-600"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>

          <h2 className="mb-2 text-xl font-semibold text-gray-900">
            What happens next?
          </h2>

          <ul className="mb-8 space-y-3 text-left text-sm text-gray-600">
            <li className="flex items-start gap-2">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                1
              </span>
              <span>Check your email for the welcome packet and scan setup instructions.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                2
              </span>
              <span>Share your public API endpoints for weekly security scans.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                3
              </span>
              <span>Receive PDF reports every Monday with actionable findings.</span>
            </li>
          </ul>

          <Link
            href="/"
            className="inline-flex w-full cursor-pointer items-center justify-center rounded-lg bg-brand-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:ring-2 focus:ring-brand-500/20 focus:outline-none"
          >
            Back to home
          </Link>
        </div>

        <p className="mt-4 text-center text-xs text-gray-400">
          Questions? Contact support@trustpack.io
        </p>
      </div>

      <footer className="mt-16 text-center text-sm text-gray-400">
        &copy; {new Date().getFullYear()} TrustPack. All rights reserved.
      </footer>
    </main>
  )
}
