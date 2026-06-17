export interface ScanResult {
  url: string
  timestamp: string
  summary: {
    total: number
    high: number
    medium: number
    low: number
    info: number
  }
  findings: Finding[]
  headers: Record<string, string>
}

export interface Finding {
  id: string
  severity: "high" | "medium" | "low" | "info"
  title: string
  description: string
  recommendation: string
  evidence?: string
}

async function checkEndpoint(url: string): Promise<{ status: number; headers: Record<string, string>; body: string }> {
  const response = await fetch(url, {
    method: "GET",
    headers: { "User-Agent": "TrustPack-Scanner/1.0" },
    redirect: "manual",
    signal: AbortSignal.timeout(15000),
  })
  const body = await response.text()
  const headers: Record<string, string> = {}
  response.headers.forEach((v, k) => { headers[k.toLowerCase()] = v })
  return { status: response.status, headers, body }
}

function checkSecurityHeaders(headers: Record<string, string>): Finding[] {
  const findings: Finding[] = []
  const checks: Record<string, { name: string; desc: string; rec: string }> = {
    "strict-transport-security": {
      name: "HTTP Strict-Transport-Security (HSTS)",
      desc: "HSTS header is missing. Browsers will not enforce HTTPS connections.",
      rec: 'Add Strict-Transport-Security: max-age=31536000; includeSubDomains',
    },
    "content-security-policy": {
      name: "Content-Security-Policy (CSP)",
      desc: "CSP header is missing. This increases risk of XSS and data injection attacks.",
      rec: "Add a Content-Security-Policy header appropriate for your API.",
    },
    "x-content-type-options": {
      name: "X-Content-Type-Options",
      desc: "X-Content-Type-Options header is missing. Browsers may MIME-sniff responses.",
      rec: "Add X-Content-Type-Options: nosniff",
    },
    "x-frame-options": {
      name: "X-Frame-Options",
      desc: "X-Frame-Options header is missing. Your API could be embedded in iframes (clickjacking).",
      rec: "Add X-Frame-Options: DENY or SAMEORIGIN",
    },
    "cache-control": {
      name: "Cache-Control for Sensitive Data",
      desc: "Cache-Control header is missing or weak. Sensitive responses may be cached.",
      rec: 'Add Cache-Control: no-store, no-cache, must-revalidate',
    },
  }

  for (const [header, info] of Object.entries(checks)) {
    if (!headers[header]) {
      findings.push({
        id: `missing-header-${header}`,
        severity: "medium",
        title: info.name,
        description: info.desc,
        recommendation: info.rec,
      })
    }
  }

  return findings
}

function checkTls(url: string, headers: Record<string, string>, status: number): Finding[] {
  const findings: Finding[] = []
  const urlObj = new URL(url)

  if (urlObj.protocol === "http:" && urlObj.hostname !== "localhost" && urlObj.hostname !== "127.0.0.1") {
    findings.push({
      id: "no-tls",
      severity: "high",
      title: "HTTPS Not Enforced",
      description: "The endpoint uses plain HTTP instead of HTTPS. All data transmitted is unencrypted.",
      recommendation: "Switch to HTTPS with a valid TLS certificate.",
    })
  }

  if (headers["location"]) {
    const location = headers["location"]
    if (location.startsWith("http://")) {
      findings.push({
        id: "redirects-to-http",
        severity: "high",
        title: "Redirects to HTTP",
        description: `The server redirects to a non-HTTPS URL: ${location}`,
        recommendation: "Ensure all redirects point to HTTPS URLs.",
      })
    }
  }

  return findings
}

function checkCors(headers: Record<string, string>): Finding[] {
  const findings: Finding[] = []
  const acao = headers["access-control-allow-origin"]

  if (!acao) {
    findings.push({
      id: "missing-cors",
      severity: "info",
      title: "CORS Policy Not Configured",
      description: "No Access-Control-Allow-Origin header found. This is normal for server-to-server APIs not consumed by browsers.",
      recommendation: "If your API is consumed by web apps, configure a CORS policy. If not, this is fine.",
    })
  } else if (acao === "*") {
    findings.push({
      id: "cors-wildcard",
      severity: "low",
      title: "Permissive CORS Policy (Wildcard)",
      description: "Access-Control-Allow-Origin is set to '*', allowing any origin to read responses.",
      recommendation: "Restrict CORS to specific origins if sensitive data is served.",
    })
  }

  return findings
}

function checkAuthEndpoints(url: string, body: string, status: number): Finding[] {
  const findings: Finding[] = []

  const authIndicators = ["login", "signin", "oauth", "token", "auth", "api-key", "apikey", "secret"]
  const commonPaths = ["/admin", "/api", "/v1", "/graphql", "/.env", "/config", "/swagger", "/docs", "/health", "/metrics"]

  for (const path of commonPaths) {
    if (url.endsWith(path)) {
      if (status === 200) {
        findings.push({
          id: `exposed-${path.slice(1)}`,
          severity: "medium",
          title: `Potentially Exposed Endpoint: ${path}`,
          description: `The endpoint ${path} returned 200 OK. This could expose internal APIs or configuration.`,
          recommendation: `Restrict access to ${path} behind authentication or network-level controls.`,
        })
      }
      break
    }
  }

  return findings
}

const LEAK_PRIVATE_KEY = /-----BEGIN\s+(RSA|EC|DSA|OPENSSH|PGP)\s+PRIVATE\s+KEY-----/i
const LEAK_STRIPE = /(?:sk|pk)_(?:live|test)_[a-zA-Z0-9]{24,}/
const LEAK_AWS = /AKIA[0-9A-Z]{16}/
const LEAK_GITHUB = /ghp_[a-zA-Z0-9]{36}/
const LEAK_PASSWORD = /"password"\s*:\s*"[^"]+"/i
const LEAK_TOKEN = /"token"\s*:\s*"[a-zA-Z0-9\-_.]{20,}"/i
const LEAK_SECRET = /"secret"\s*:\s*"[^"]+"/i
const LEAK_STACKTRACE = /(?:stacktrace|stack trace|at .+?\(|File\s+")/i

function checkBodyLeaks(body: string): Finding[] {
  const findings: Finding[] = []

  function add(s: string, sev: "high" | "medium" | "info", re: RegExp) {
    if (re.test(body)) {
      findings.push({
        id: `leaked-${s.toLowerCase().replace(/\s+/g, "-")}`,
        severity: sev,
        title: s,
        description: "Potentially sensitive data was found in the response body.",
        recommendation: "Ensure sensitive data is not returned in API responses. Use response filtering and masking.",
      })
    }
  }

  add("Private Key Exposed", "high", LEAK_PRIVATE_KEY)
  add("Stripe API Key Potentially Exposed", "high", LEAK_STRIPE)
  add("AWS Access Key Potentially Exposed", "high", LEAK_AWS)
  add("GitHub Token Potentially Exposed", "high", LEAK_GITHUB)
  add("Password in Response Body", "high", LEAK_PASSWORD)
  add("Token in Response Body", "medium", LEAK_TOKEN)
  add("Secret in Response Body", "medium", LEAK_SECRET)
  add("Stack Trace in Response", "medium", LEAK_STACKTRACE)

  return findings
}

export async function scanUrl(targetUrl: string): Promise<ScanResult> {
  const url = targetUrl.startsWith("http") ? targetUrl : `https://${targetUrl}`
  const { status, headers, body } = await checkEndpoint(url)

  const findings: Finding[] = [
    ...checkSecurityHeaders(headers),
    ...checkTls(url, headers, status),
    ...checkCors(headers),
    ...checkAuthEndpoints(url, body, status),
    ...checkBodyLeaks(body),
  ]

  const summary = { total: findings.length, high: 0, medium: 0, low: 0, info: 0 }
  for (const f of findings) { summary[f.severity]++ }

  return { url, timestamp: new Date().toISOString(), summary, findings, headers }
}

export function findingsToMarkdown(result: ScanResult): string {
  const severityLabel = (s: string) => {
    const labels: Record<string, string> = { high: "🔴 High", medium: "🟡 Medium", low: "🟢 Low", info: "ℹ️ Info" }
    return labels[s] || s
  }

  let md = `# TrustPack Vulnerability Report\n\n`
  md += `**Target**: ${result.url}\n`
  md += `**Scan Date**: ${new Date(result.timestamp).toLocaleDateString()}\n`
  md += `**Status**: ${result.summary.total} findings (${result.summary.high} high, ${result.summary.medium} medium, ${result.summary.low} low, ${result.summary.info} info)\n\n`
  md += `---\n\n`

  if (result.findings.length === 0) {
    md += `✅ **No issues found.** The endpoint passed basic security checks.\n\n`
    md += `*Note: This is an automated scan for informational purposes. It is not a comprehensive penetration test.*\n`
    return md
  }

  for (const finding of result.findings) {
    md += `### ${severityLabel(finding.severity)}: ${finding.title}\n\n`
    md += `${finding.description}\n\n`
    md += `**Recommendation**: ${finding.recommendation}\n\n`
    if (finding.evidence) {
      md += `**Evidence**:\n\`\`\`\n${finding.evidence}\n\`\`\`\n\n`
    }
    md += `---\n\n`
  }

  md += `*TrustPack • Automated security scan • ${new Date(result.timestamp).toLocaleDateString()}*\n`
  return md
}

export async function scanAndReport(targetUrl: string, outputPath?: string): Promise<{ result: ScanResult; markdown: string }> {
  const result = await scanUrl(targetUrl)
  const markdown = findingsToMarkdown(result)

  if (outputPath) {
    const fs = await import("fs/promises")
    await fs.writeFile(outputPath, markdown, "utf-8")
  }

  return { result, markdown }
}
