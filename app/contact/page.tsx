"use client"

import { useState, FormEvent } from "react"

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError("")

    const fd = new FormData(e.currentTarget)
    const body = {
      name: fd.get("name"),
      email: fd.get("email"),
      message: fd.get("message"),
    }

    try {
      // Formspree endpoint - replace with actual endpoint when configured
      const res = await fetch("https://formspree.io/f/YOUR_FORM_ID", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      if (!res.ok) throw new Error("Failed to send message")
      setSubmitted(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    }
  }

  return (
    <main className="flex min-h-dvh flex-col items-center px-4 py-16">
      {/* Hero */}
      <div className="w-full max-w-2xl text-center">
        <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-700">
          <span className="h-2 w-2 rounded-full bg-green-500" />
          Get in touch
        </div>

        <h1 className="mb-4 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          Contact TrustPack
        </h1>

        <p className="mx-auto mb-10 max-w-lg text-lg text-gray-600">
          Have questions about API security scanning? We&apos;ll respond within 24 hours.
        </p>
      </div>

      {/* Form / Success Card */}
      <div className="w-full max-w-lg">
        {!submitted ? (
          <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
            <h2 className="mb-1 text-xl font-semibold text-gray-900">
              Send us a message
            </h2>
            <p className="mb-6 text-sm text-gray-500">
              We&apos;ll get back to you as soon as possible.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">Your name</label>
                <input id="name" name="name" type="text" required placeholder="Jane Smith"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none" />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email address</label>
                <input id="email" name="email" type="email" required placeholder="jane@acme.com"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none" />
              </div>
              <div>
                <label htmlFor="message" className="block text-sm font-medium text-gray-700">Message</label>
                <textarea id="message" name="message" required rows={4} placeholder="How can we help?"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none resize-y" />
              </div>

              <button type="submit"
                className="w-full cursor-pointer rounded-lg bg-brand-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:ring-2 focus:ring-brand-500/20 focus:outline-none">
                Send message
              </button>
            </form>

            {error && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}
          </div>
        ) : (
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
              Message sent!
            </h2>

            <p className="mb-6 text-sm text-gray-600">
              Thank you for reaching out. We&apos;ll respond within 24 hours.
            </p>

            <a
              href="/"
              className="inline-flex w-full cursor-pointer items-center justify-center rounded-lg bg-brand-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:ring-2 focus:ring-brand-500/20 focus:outline-none"
            >
              Back to home
            </a>
          </div>
        )}

        <p className="mt-4 text-center text-xs text-gray-400">
          We typically respond within 24 hours on business days.
        </p>
      </div>

      <footer className="mt-16 text-center text-sm text-gray-400">
        &copy; {new Date().getFullYear()} TrustPack. All rights reserved.
      </footer>
    </main>
  )
}