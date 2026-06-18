import { scanAndReport } from "./scanner"

const url = process.argv[2]
if (!url) {
  console.error("Usage: bun run scanner/index.ts <url>")
  process.exit(1)
}

scanAndReport(url, `scan-report-${Date.now()}.md`).then(({ result, markdown }) => {
  console.log(`\nScan complete: ${result.url}`)
  console.log(`Findings: ${result.summary.total} (${result.summary.high} high, ${result.summary.medium} medium, ${result.summary.low} low, ${result.summary.info} info)`)
  console.log(`\n${markdown}`)
}).catch(err => {
  console.error("Scan failed:", err)
  process.exit(1)
})
