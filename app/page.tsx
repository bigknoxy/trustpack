"use client"

import { useState, FormEvent } from "react"
import Link from "next/link"

interface ScanFinding {
  id: string
  severity: string
  title: string
  description: string
  recommendation: string
}

interface ScanSummary {
  total: number
  high: number
  medium: number
  low: number
  info: number
}

interface ScanResult {
  success: boolean
  url: string
  timestamp: string
  summary: ScanSummary
  findings: ScanFinding[]
  markdown: string
  error?: string
}

export default function Home() {
  const [scanning, setScanning] = useState(false)
  const [result, setResult] = useState<ScanResult | null>(null)
  const [error, setError] = useState("")

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setScanning(true)
    setError("")
    setResult(null)

    const fd = new FormData(e.currentTarget)
    const body = {
      name: fd.get("name"),
      email: fd.get("email"),
      company: fd.get("company"),
      apiUrl: fd.get("apiUrl"),
    }

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Scan failed")
      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setScanning(false)
    }
  }

  const severityColor = (s: string) => {
    const c: Record<string, string> = { high: "text-red-600 bg-red-50 border-red-200", medium: "text-amber-600 bg-amber-50 border-amber-200", low: "text-green-600 bg-green-50 border-green-200", info: "text-gray-600 bg-gray-50 border-gray-200" }
    return c[s] || c.info
  }

  return (
    <main className="flex min-h-dvh flex-col items-center px-4 py-16">
      {/* Hero */}
      <div className="w-full max-w-2xl text-center">
        <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-700">
          <span className="h-2 w-2 rounded-full bg-green-500" />
          Trusted by 100+ SaaS teams
        </div>

        <h1 className="mb-4 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          API security scans that save founders hours.
        </h1>

        <p className="mx-auto mb-10 max-w-lg text-lg text-gray-600">
          Weekly scans reveal public-facing gaps before prospects do, with simple PDF reports you can reuse in deal cycles.
        </p>

        <div className="flex items-center justify-center gap-4 mb-10">
          <Link href="/why" className="text-sm text-brand-600 hover:text-brand-700 transition">
            Why TrustPack exists →
          </Link>
          <span className="text-gray-300">·</span>
          <a href="https://buy.stripe.com/test/placeholder" target="_blank" rel="noopener noreferrer"
            className="text-sm font-semibold text-brand-600 hover:text-brand-700 transition">
            Get Started — $49/mo
          </a>
        </div>
      </div>

      {/* Pricing Section */}
      <div className="w-full max-w-2xl mt-16">
        <h2 className="mb-8 text-center text-2xl font-bold text-gray-900">Simple pricing</h2>
        <div className="rounded-xl border border-brand-200 bg-brand-50/30 p-8">
          <div className="text-center">
            <div className="mb-4">
              <span className="text-5xl font-bold text-gray-900">$49</span>
              <span className="text-lg text-gray-600">/month</span>
            </div>
            <p className="mb-6 text-gray-600">
              Weekly API security scans with PDF reports
            </p>
            <ul className="mb-8 space-y-3 text-left text-sm text-gray-600">
              <li className="flex items-center gap-2">
                <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75" />
                </svg>
                <span>2 scans per week (public endpoints)</span>
              </li>
              <li className="flex items-center gap-2">
                <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75" />
                </svg>
                <span>PDF reports delivered to your inbox</span>
              </li>
              <li className="flex items-center gap-2">
                <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75" />
                </svg>
                <span>Cancel anytime</span>
              </li>
            </ul>
            <a href="https://buy.stripe.com/test/placeholder" target="_blank" rel="noopener noreferrer"
              className="inline-flex w-full cursor-pointer items-center justify-center rounded-lg bg-brand-600 px-6 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:ring-2 focus:ring-brand-500/20 focus:outline-none">
              Subscribe now
            </a>
          </div>
        </div>
      </div>

      {/* Form / Results Card */}
      <div className="w-full max-w-lg">
        {!result ? (
          <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
            <h2 className="mb-1 text-xl font-semibold text-gray-900">
              Scan your API
            </h2>
            <p className="mb-6 text-sm text-gray-500">
              Free tier: 1 scan/month. No credit card required.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">Your name</label>
                <input id="name" name="name" type="text" required placeholder="Jane Smith"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none" />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">Work email</label>
                <input id="email" name="email" type="email" required placeholder="jane@acme.com"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none" />
              </div>
              <div>
                <label htmlFor="company" className="block text-sm font-medium text-gray-700">Company</label>
                <input id="company" name="company" type="text" required placeholder="Acme, Inc."
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none" />
              </div>
              <div>
                <label htmlFor="apiUrl" className="block text-sm font-medium text-gray-700">Public API URL to scan</label>
                <input id="apiUrl" name="apiUrl" type="url" required placeholder="https://api.example.com/v1"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none" />
              </div>

              <button type="submit" disabled={scanning}
                className="w-full cursor-pointer rounded-lg bg-brand-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed focus:ring-2 focus:ring-brand-500/20 focus:outline-none">
                {scanning ? "Scanning..." : "Run free security scan"}
              </button>
            </form>

            {error && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Scan Results</h2>
              <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700 border border-green-200">
                Complete
              </span>
            </div>

            <p className="mb-4 text-sm text-gray-500">
              <span className="font-medium text-gray-700">{result.url}</span>
              {" · "}{new Date(result.timestamp).toLocaleDateString()}
            </p>

            <div className="mb-6 grid grid-cols-4 gap-2">
              {(["high", "medium", "low", "info"] as const).map(s => (
                <div key={s} className={`rounded-lg border p-2 text-center ${severityColor(s)}`}>
                  <div className="text-lg font-bold">{result.summary[s]}</div>
                  <div className="text-xs capitalize">{s}</div>
                </div>
              ))}
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {result.findings.map(f => (
                <div key={f.id} className={`rounded-lg border p-3 text-sm ${severityColor(f.severity)}`}>
                  <div className="font-semibold">{f.title}</div>
                  <p className="mt-1 opacity-80">{f.description}</p>
                  <p className="mt-1 font-medium">→ {f.recommendation}</p>
                </div>
              ))}
              {result.findings.length === 0 && (
                <p className="text-center text-sm text-gray-500 py-8">No issues found. Your API looks good!</p>
              )}
            </div>

            <button onClick={() => setResult(null)}
              className="mt-6 w-full cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 focus:outline-none">
              Scan another URL
            </button>
          </div>
        )}

        <p className="mt-4 text-center text-xs text-gray-400">
          Automated scan for informational purposes only. We scan only public endpoints you specify.
        </p>
      </div>

      <footer className="mt-16 text-center text-sm text-gray-400">
        &copy; {new Date().getFullYear()} TrustPack. All rights reserved.
      </footer>
    </main>
  )
}
