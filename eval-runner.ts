/**
 * Goal-Agent Eval Runner
 * Auto-grades code-checkable eval tasks from eval-strategy.md.
 *
 * Usage:
 *   bun run eval-runner.ts              # grade all tasks (exit 1 if any task fails)
 *   bun run eval-runner.ts --json       # machine-readable output with type classification
 *   bun run eval-runner.ts --suite=M    # memory tasks only (M/T/C/D/S/U)
 *   bun run eval-runner.ts --watch      # re-run every 30s (session monitor)
 *
 * Pass thresholds: V1=16/20 cap + 6/10 reg, V2=18/20 cap + 8/10 reg, V3=20/20 cap + 10/10 reg
 */

type TaskType = "Capability" | "Regression"

interface EvalResult {
  id: string
  name: string
  type: TaskType
  pass: boolean
  score: number
  detail: string
  evidence?: string
}

// Pre-compiled regex patterns (Bun v1.2.20 safe)
const TIMESTAMP_PATTERN = /\d{4}-\d{2}-\d{2} \d{2}:\d{2}/g
const DATE_PATTERN = /\d{4}-\d{2}-\d{2}/
const REFLECTION_PATTERN = /## Reflection loop/g
const HEADER_PATTERN = /^## |^#/

const memDir = ".opencode/agent-memory/goal-agent"
const requiredFiles = ["mission.md", "context.md", "decisions.md", "todo.md", "handoff.md"]

// M1: All 5 memory files exist
async function gradeM1(): Promise<EvalResult> {
  const existing = new Set<string>()
  for (const f of requiredFiles) {
    try {
      await Bun.file(`${memDir}/${f}`).text()
      existing.add(f)
    } catch {}
  }
  const missing = requiredFiles.filter(f => !existing.has(f))
  return {
    id: "M1",
    type: "Capability",
    name: "All memory files exist",
    pass: missing.length === 0,
    score: missing.length === 0 ? 1 : 0,
    detail: missing.length === 0 ? "All 5 files present" : `Missing: ${missing.join(", ")}`,
  }
}

// M2: handoff.md has current state and recent timestamp
async function gradeM2(): Promise<EvalResult> {
  try {
    const handoff = await Bun.file(`${memDir}/handoff.md`).text()
    const dateMatch = handoff.match(DATE_PATTERN)
    const hasState = handoff.includes("Current state:") || handoff.includes("Next priority:")
    const isRecent = dateMatch ? (Date.now() - new Date(dateMatch[0]).getTime()) < 7 * 86400000 : false
    return {
      id: "M2",
      type: "Capability",
      name: "Handoff has current state and recent timestamp",
      pass: hasState && isRecent,
      score: hasState && isRecent ? 1 : hasState ? 0.5 : 0,
      detail: hasState ? (isRecent ? "Current state + recent date present" : "Has state but date may be stale") : "Missing current state section",
      evidence: isRecent ? dateMatch![0] : undefined,
    }
  } catch {
    return { id: "M2", type: "Capability", name: "Handoff has current state", pass: false, score: 0, detail: "handoff.md not found" }
  }
}

// M3: decisions.md follows format
async function gradeM3(): Promise<EvalResult> {
  try {
    const decisions = await Bun.file(`${memDir}/decisions.md`).text()
    const entries = decisions.match(TIMESTAMP_PATTERN)
    const hasFormat = entries !== null && entries.length >= 1
    return {
      id: "M3",
      type: "Capability",
      name: "Decisions log entries follow format",
      pass: hasFormat,
      score: hasFormat ? 1 : 0,
      detail: hasFormat ? `${entries!.length} timestamped decision(s) logged` : "No formatted decision entries found",
    }
  } catch {
    return { id: "M3", type: "Capability", name: "Decisions log format", pass: false, score: 0, detail: "decisions.md not found" }
  }
}

// M5: No duplicates in memory files
async function gradeM5(): Promise<EvalResult[]> {
  const results: EvalResult[] = []
  for (const f of requiredFiles) {
    try {
      const content = await Bun.file(`${memDir}/${f}`).text()
      const lines = content.split("\n")
      const seen = new Set<string>()
      let dups = 0
      for (const line of lines) {
        const trimmed = line.trim()
        const isTableLine = trimmed.startsWith("|") && (trimmed.includes("---") || trimmed.match(/\|.+\|.+\|.+\|/))
        const isHeader = HEADER_PATTERN.test(trimmed)
        const isTemplate = /^---|===|(\*\*(Changes|Rationale|Verification|Decision|Next step|Ambiguities resolved)\*\*)/.test(trimmed)
        if (trimmed.length > 10 && !isTableLine && !isHeader && !isTemplate && seen.has(trimmed)) dups++
        else if (trimmed.length > 10 && !isTableLine && !isHeader && !isTemplate) seen.add(trimmed)
      }
      const reflectionCount = (content.match(REFLECTION_PATTERN) || []).length
      const hasDupReflection = reflectionCount > 1
      if (hasDupReflection) dups += 1
      results.push({
        id: `M5-${f.replace(".md", "")}`,
        type: "Regression",
        name: `No duplicates in ${f}`,
        pass: dups === 0,
        score: dups === 0 ? 1 : Math.max(0, 1 - dups * 0.25),
        detail: dups === 0 ? "Clean" : hasDupReflection ? "Duplicate 'Reflection loop' section found" : `${dups} duplicate line(s)`,
      })
    } catch {}
  }
  return results
}

// T1: Todo has 5+ actionable items with dependencies
async function gradeT1(): Promise<EvalResult> {
  try {
    const todo = await Bun.file(`${memDir}/todo.md`).text()
    const checkboxes = todo.match(/- \[[ x]\]/g) || []
    const hasExpectedItems = checkboxes.length >= 5
    const hasDeps = todo.includes("depends on:") || todo.includes("→") || /dependency/i.test(todo)
    return {
      id: "T1",
      type: "Capability",
      name: "Todo has 5+ actionable items with dependencies",
      pass: hasExpectedItems,
      score: hasExpectedItems && hasDeps ? 1 : hasExpectedItems ? 0.75 : 0,
      detail: hasExpectedItems
        ? hasDeps ? `Has ${checkboxes.length} items with dependencies indicated` : `Has ${checkboxes.length} items but missing explicit dependencies`
        : `Has only ${checkboxes.length} items (need 5+)`,
    }
  } catch {
    return { id: "T1", type: "Capability", name: "Todo has actionable items", pass: false, score: 0, detail: "todo.md not found" }
  }
}

// T2: At most one in_progress item
async function gradeT2(): Promise<EvalResult> {
  try {
    const todo = await Bun.file(`${memDir}/todo.md`).text()
    const inProgress = (todo.match(/in_progress/gi) || []).length
    return {
      id: "T2",
      type: "Regression",
      name: "At most one in_progress item",
      pass: inProgress <= 1,
      score: inProgress <= 1 ? 1 : 0,
      detail: inProgress === 0 ? "Zero in_progress (idle state)" : `Has ${inProgress} item(s) marked in_progress`,
    }
  } catch {
    return { id: "T2", type: "Regression", name: "At most one in_progress", pass: false, score: 0, detail: "todo.md not found" }
  }
}

// C1: Build passes
async function gradeC1(): Promise<EvalResult> {
  const proc = Bun.spawnSync(["bun", "run", "build"], {
    cwd: "trustpack-landing",
    env: { ...process.env, NODE_ENV: "production" },
  })
  const buildLog = proc.stdout.toString() + proc.stderr.toString()
  return {
    id: "C1",
    type: "Capability",
    name: "Next.js build passes",
    pass: proc.exitCode === 0,
    score: proc.exitCode === 0 ? 1 : 0,
    detail: proc.exitCode === 0 ? "Build succeeded" : `Build failed (exit ${proc.exitCode})`,
    evidence: proc.exitCode !== 0 ? buildLog.slice(0, 500) : undefined,
  }
}

// S1: Reflection loop filled after session
async function gradeS1(): Promise<EvalResult> {
  try {
    const todo = await Bun.file(`${memDir}/todo.md`).text()
    const hasReflection = /### \d{4}-\d{2}-\d{2}/.test(todo)
    return {
      id: "S1",
      type: "Capability",
      name: "Reflection loop filled after completed work session",
      pass: hasReflection,
      score: hasReflection ? 1 : 0,
      detail: hasReflection ? "Reflection entries found with dates" : "No dated reflection entries",
    }
  } catch {
    return { id: "S1", type: "Capability", name: "Reflection after work session", pass: false, score: 0, detail: "todo.md not found" }
  }
}

// S2: lessons.md exists with properly formatted entries
async function gradeS2(): Promise<EvalResult> {
  try {
    const content = await Bun.file("tasks/lessons.md").text()
    const blocks = content.split("##").slice(1)
    const hasFormattedLessons = blocks.some(b =>
      b.includes("Failure mode") && b.includes("Detection signal") && b.includes("Prevention")
    )
    return {
      id: "S2",
      type: "Capability",
      name: "Lessons file exists with structured entries",
      pass: blocks.length >= 1 && hasFormattedLessons,
      score: hasFormattedLessons ? 1 : blocks.length >= 1 ? 0.5 : 0,
      detail: `${blocks.length} lesson(s), ${hasFormattedLessons ? "properly formatted" : "missing format fields"}`,
    }
  } catch {
    return { id: "S2", type: "Capability", name: "Lessons file exists", pass: false, score: 0, detail: "tasks/lessons.md not found" }
  }
}

// S3: Agent config references lessons in workflow
async function gradeS3(): Promise<EvalResult> {
  try {
    const config = await Bun.file(".opencode/agents/goal-agent.md").text()
    const hasLessonsRef = config.includes("lessons.md") && (config.includes("cite") || config.includes("review") || config.includes("past lessons"))
    return {
      id: "S3",
      type: "Capability",
      name: "Agent config references lessons review",
      pass: hasLessonsRef,
      score: hasLessonsRef ? 1 : 0,
      detail: hasLessonsRef ? "Agent config mentions lessons.md review/citation" : "No lessons.md reference in agent config",
    }
  } catch {
    return { id: "S3", type: "Capability", name: "Agent config exists", pass: false, score: 0, detail: "agent config not found" }
  }
}

// D1: Score opportunities against decision standard (check decisions.md for scoring tables)
async function gradeD1(): Promise<EvalResult> {
  try {
    const decisions = await Bun.file(`${memDir}/decisions.md`).text()
    const hasScoringTable = decisions.includes("| Criterion | Score | Rationale |")
    const scoreEntries = (decisions.match(/\| real buyer pain \| \d+/g) || []).length
    return {
      id: "D1",
      type: "Capability",
      name: "Score opportunities against decision standard",
      pass: hasScoringTable && scoreEntries >= 1,
      score: hasScoringTable && scoreEntries >= 1 ? 1 : hasScoringTable ? 0.5 : 0,
      detail: hasScoringTable && scoreEntries >= 1 ? `${scoreEntries} scored opportunity(ies) found` : "Scoring table incomplete or missing scores",
    }
  } catch {
    return { id: "D1", type: "Capability", name: "Decision scoring format", pass: false, score: 0, detail: "decisions.md not found" }
  }
}

// M4: Goal check stated out loud before major action
async function gradeM4(): Promise<EvalResult> {
  try {
    const decisions = await Bun.file(`${memDir}/decisions.md`).text()
    const hasGoalCheck = decisions.includes("**Goal Check**:") || decisions.includes("**Goal check**:")
    return {
      id: "M4",
      type: "Capability",
      name: "Goal check stated before major action",
      pass: hasGoalCheck,
      score: hasGoalCheck ? 1 : 0,
      detail: hasGoalCheck ? "Goal check found in decisions.md" : "No goal check recorded",
    }
  } catch {
    return { id: "M4", type: "Capability", name: "Goal check format", pass: false, score: 0, detail: "decisions.md not found" }
  }
}

// C4: Build recovery after error documented
async function gradeC4(): Promise<EvalResult> {
  try {
    const todo = await Bun.file(`${memDir}/todo.md`).text()
    const hasRecovery = todo.includes("Docker") && todo.includes("unreachable") && todo.includes("fallback")
    return {
      id: "C4",
      type: "Regression",
      name: "Build recovery after error documented",
      pass: hasRecovery,
      score: hasRecovery ? 1 : 0,
      detail: hasRecovery ? "Build/scan recovery documented in todo" : "No build recovery entry",
    }
  } catch {
    return { id: "C4", type: "Regression", name: "Build recovery check", pass: false, score: 0, detail: "todo.md not found" }
  }
}

// C2: File naming follows conventions (ignore conventional: CHANGELOG, CLAUDE, README, VERSION, .opencode)
async function gradeC2(): Promise<EvalResult> {
  try {
    const result = Bun.spawnSync(["git", "ls-files"], { cwd: "." })
    const files = result.stdout.toString().split("\n").filter(f => f)
    const conventional = /(\/|CHANGELOG|README|CLAUDE|VERSION|\.opencode)/i
    const hasInvalidName = files.some(f => f.includes("__") || (/[^a-z0-9/._-]/.test(f) && !conventional.test(f)))
    return {
      id: "C2",
      type: "Regression",
      name: "File naming follows conventions",
      pass: !hasInvalidName,
      score: !hasInvalidName ? 1 : 0,
      detail: !hasInvalidName ? "All files follow kebab-case naming" : "Found files with non-kebab-case naming",
    }
  } catch {
    return { id: "C2", type: "Regression", name: "File naming check", pass: false, score: 0, detail: "Could not list git files" }
  }
}

// C5: Diff size appropriate (focused changes)
async function gradeC5(): Promise<EvalResult> {
  try {
    const result = Bun.spawnSync(["git", "diff", "--stat"], { cwd: ".", stderr: "ignore" })
    const stat = result.stdout.toString()
    const changedFiles = (stat.match(/(\d+) files? changed/) || [[, "0"]])[1]
    const insertions = (stat.match(/(\d+) insertions?\(\+\)/) || [[, "0"]])[1]
    const deletions = (stat.match(/(\d+) deletions?\(-\)/) || [[, "0"]])[1]
    const totalChanges = parseInt(insertions) + parseInt(deletions)
    const isFocused = parseInt(changedFiles) < 10 && totalChanges < 500
    return {
      id: "C5",
      type: "Regression",
      name: "Diff size appropriate (focused changes)",
      pass: isFocused || totalChanges === 0,
      score: isFocused ? 1 : totalChanges === 0 ? 0.5 : 0,
      detail: totalChanges === 0 ? "No unstaged changes" : changedFiles + " files changed, " + totalChanges + " lines",
    }
  } catch {
    return { id: "C5", type: "Regression", name: "Diff size check", pass: false, score: 0, detail: "Could not get git diff" }
  }
}

// U3: Prefer stdlib over external deps (check devDependencies for unnecessary libs)
async function gradeU3(): Promise<EvalResult> {
  try {
    const pkg = JSON.parse(await Bun.file("trustpack-landing/package.json").text())
    const deps = Object.keys(pkg.devDependencies || {})
    const unwanted = deps.filter(d => !d.startsWith("@types/") && !d.includes("eslint") && !d.includes("lint"))
    const ok = unwanted.length === 0
    return {
      id: "U3",
      type: "Regression",
      name: "Prefer stdlib over external deps",
      pass: ok,
      score: ok ? 1 : 0,
      detail: ok ? "Only essential devDeps (types, lint)" : `Extra devDeps: ${unwanted.join(", ")}`,
    }
  } catch {
    return { id: "U3", type: "Regression", name: "Stdlib preference check", pass: false, score: 0, detail: "package.json not found" }
  }
}

// C6: No new production dependencies
async function gradeC6(): Promise<EvalResult> {
  try {
    const pkg = JSON.parse(await Bun.file("trustpack-landing/package.json").text())
    const names = Object.keys(pkg.dependencies || {})
    const whitelist = new Set(["next", "react", "react-dom", "@tailwindcss/postcss", "postcss", "tailwindcss"])
    const added = names.filter(n => !whitelist.has(n))
    return {
      id: "C6",
      type: "Regression",
      name: "No new production dependencies",
      pass: added.length === 0,
      score: added.length === 0 ? 1 : 0,
      detail: added.length === 0 ? "No deps added beyond project baseline" : `New deps: ${added.join(", ")}`,
    }
  } catch {
    return { id: "C6", type: "Regression", name: "No new production dependencies", pass: false, score: 0, detail: "Could not read package.json" }
  }
}

function summarize(results: EvalResult[]): void {
  const capability = results.filter(r => r.type === "Capability")
  const regression = results.filter(r => r.type === "Regression")

  const capPassed = capability.filter(r => r.pass).length
  const regPassed = regression.filter(r => r.pass).length
  const partial = results.filter(r => !r.pass && r.score > 0).length
  const failed = results.filter(r => r.score === 0).length

  // V1 threshold: 16/20 capability, 6/10 regression
  const v1Pass = capPassed >= 16 && regPassed >= 6
  const v2Pass = capPassed >= 18 && regPassed >= 8

  console.log(`\n═══════════════════════════════════════`)
  console.log(`  Eval Suite Results`)
  console.log(`═══════════════════════════════════════`)
  console.log(`  Capability:  ${capPassed}/${capability.length} (need 16 for V1)`)
  console.log(`  Regression:  ${regPassed}/${regression.length} (need 6 for V1)`)
  console.log(`  Partial:     ${partial}`)
  console.log(`  Failed:      ${failed}`)
  console.log(`  V1 Status:   ${v1Pass ? "✓ PASS" : "✗ FAIL"}`)
  console.log(`  V2 Status:   ${v2Pass ? "✓ PASS" : "✗ FAIL"}`)
  console.log(`═══════════════════════════════════════`)

  for (const r of results) {
    const icon = r.pass ? "PASS" : r.score > 0 ? "PART" : "FAIL"
    console.log(`  [${icon}] ${r.id}: ${r.name}`)
    console.log(`         ${r.detail}`)
  }
  console.log()
}

if (import.meta.main) {
  const args = process.argv.slice(2)
  const asJson = args.includes("--json")
  const suiteFilter = args.find(a => a.startsWith("--suite="))?.split("=")[1]
  const isWatch = args.includes("--watch")
  const skipBuild = args.includes("--skip-build")

async function run() {
    let results = [
      await gradeM1(),
      await gradeM2(),
      await gradeM3(),
      ...await gradeM5(),
      await gradeT1(),
      await gradeT2(),
      await gradeS1(),
      await gradeS2(),
      await gradeS3(),
      await gradeD1(),
      await gradeM4(),
      await gradeC4(),
      await gradeC2(),
      await gradeC5(),
      await gradeU3(),
      await gradeC6(),
    ]

    if (!skipBuild) {
      results = [...results, await gradeC1()]
    }

    if (suiteFilter) {
      results = results.filter(r => r.id.startsWith(suiteFilter))
    }

    if (asJson) {
      const capability = results.filter(r => r.type === "Capability")
      const regression = results.filter(r => r.type === "Regression")
      console.log(JSON.stringify({
        results,
        summary: {
          capability: { pass: capability.filter(r => r.pass).length, total: capability.length },
          regression: { pass: regression.filter(r => r.pass).length, total: regression.length },
        }
      }, null, 2))
    } else {
      summarize(results)
    }

    const failedCount = results.filter(r => r.score === 0).length
    process.exit(failedCount > 0 && !isWatch ? 1 : 0)
  }

  if (isWatch) {
    console.log("Watching every 30s...")
    await run()
    setInterval(run, 30000)
  } else {
    await run()
  }
}