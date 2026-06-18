import { NextRequest, NextResponse } from "next/server"
import { scanAndReport } from "../../../lib/scanner"

export async function POST(request: NextRequest) {
  try {
    let apiUrl: string | undefined
    const ct = request.headers.get("content-type") || ""

    if (ct.includes("application/json")) {
      const body = await request.json()
      apiUrl = body.apiUrl
    } else {
      const fd = await request.formData()
      apiUrl = fd.get("apiUrl") as string
    }

    if (!apiUrl) {
      return NextResponse.json({ error: "API URL is required" }, { status: 400 })
    }

    const url = apiUrl.startsWith("http") ? apiUrl : `https://${apiUrl}`
    new URL(url)

    const { result, markdown } = await scanAndReport(url)

    return NextResponse.json({
      success: true,
      url: result.url,
      timestamp: result.timestamp,
      summary: result.summary,
      findings: result.findings,
      markdown,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : "Scan failed"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
