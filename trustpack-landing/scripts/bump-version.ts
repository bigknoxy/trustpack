import { readFileSync, writeFileSync } from "fs"
import { execSync } from "child_process"
import { resolve } from "path"

const ROOT = resolve(import.meta.dirname, "..")
const VERSION_FILE = resolve(ROOT, "VERSION")
const CHANGELOG_FILE = resolve(ROOT, "CHANGELOG.md")
const PACKAGE_JSON = resolve(ROOT, "package.json")

type BumpType = "major" | "minor" | "patch"

function getVersion(): string {
  return readFileSync(VERSION_FILE, "utf-8").trim()
}

function writeVersion(v: string): void {
  writeFileSync(VERSION_FILE, v + "\n")
}

function bump(v: string, type: BumpType): string {
  const parts = v.split(".").map(Number)
  if (parts.length !== 3 || parts.some(isNaN))
    throw new Error("Invalid SemVer: " + v)
  let [major, minor, patch] = parts
  if (type === "major") {
    major += 1
    minor = 0
    patch = 0
  } else if (type === "minor") {
    minor += 1
    patch = 0
  } else {
    patch += 1
  }
  return `${major}.${minor}.${patch}`
}

function getCommitsSinceLastTag(tag: string | null): string {
  const range = tag ? `${tag}..HEAD` : "--root"
  try {
    return execSync(
      `git log ${range} --format="%s|||%b" --no-merges`,
      { encoding: "utf-8", cwd: ROOT }
    ).trim()
  } catch {
    return ""
  }
}

function formatChangelogEntry(newVersion: string, commits: string): string {
  const lines = commits
    .split("\n")
    .map((l) => l.split("|||")[0].trim())
    .filter(Boolean)

  const groups: Record<string, string[]> = {
    feat: [],
    fix: [],
    chore: [],
    docs: [],
    refactor: [],
    style: [],
    perf: [],
    test: [],
    other: [],
  }

  for (const line of lines) {
    const match = line.match(/^(feat|fix|chore|docs|refactor|style|perf|test)(?:\(.+?\))?!\?:\s(.+)/i)
    if (match) {
      const type = match[1].toLowerCase()
      groups[type]?.push(match[2]) ?? groups.other.push(line)
    } else {
      groups.other.push(line)
    }
  }

  const label: Record<string, string> = {
    feat: "Added",
    fix: "Fixed",
    chore: "Changed",
    docs: "Documentation",
    refactor: "Refactored",
    style: "Style",
    perf: "Performance",
    test: "Testing",
    other: "Other",
  }

  const today = new Date().toISOString().slice(0, 10)
  const parts: string[] = [`\n## ${newVersion} — ${today}\n`]

  for (const [key, items] of Object.entries(groups)) {
    if (items.length === 0) continue
    parts.push(`\n### ${label[key]}\n`)
    for (const item of items) {
      parts.push(`- ${item.charAt(0).toUpperCase() + item.slice(1)}`)
    }
  }

  return parts.join("\n")
}

function getCurrentTag(): string | null {
  const tags = execSync("git tag --list", { encoding: "utf-8", cwd: ROOT })
    .trim()
    .split("\n")
    .filter(Boolean)
    .sort()
  return tags.length > 0 ? tags[tags.length - 1] : null
}

const arg = process.argv[2]
if (!arg || !["major", "minor", "patch"].includes(arg)) {
  console.error("Usage: bun run scripts/bump-version.ts <patch|minor|major>")
  process.exit(1)
}
const type = arg as BumpType

const oldVersion = getVersion()
const newVersion = bump(oldVersion, type)
const lastTag = getCurrentTag()
const commits = getCommitsSinceLastTag(lastTag)

writeVersion(newVersion)
console.log("  VERSION: " + oldVersion + " → " + newVersion)

const pkg = JSON.parse(readFileSync(PACKAGE_JSON, "utf-8"))
pkg.version = newVersion
writeFileSync(PACKAGE_JSON, JSON.stringify(pkg, null, 2) + "\n")
console.log("  package.json: updated to " + newVersion)

const existingChangelog = readFileSync(CHANGELOG_FILE, "utf-8")
const delimiter = "---\n"
const delimiterIdx = existingChangelog.lastIndexOf(delimiter)
const header = existingChangelog.slice(0, delimiterIdx + delimiter.length)
const entry = formatChangelogEntry(newVersion, commits)
writeFileSync(CHANGELOG_FILE, header + entry + "\n")
console.log("  CHANGELOG: entry added for " + newVersion)

execSync(
  `git add VERSION package.json CHANGELOG.md && git commit -m "chore: bump version to ${newVersion} [skip ci]" && git tag -a v${newVersion} -m "v${newVersion}"`,
  { cwd: ROOT }
)
console.log("  Git: committed and tagged v" + newVersion)
console.log("\n✅ Bumped to " + newVersion + " (" + type + ")")