import nextEnv from "@next/env"
import {spawnSync} from "node:child_process"

const {loadEnvConfig} = nextEnv

// Match Next.js: `.env.local` overrides `.env` when present.
loadEnvConfig(process.cwd())

const [command, ...args] = process.argv.slice(2)
if (!command) {
  console.error("Usage: node scripts/run-with-env.mjs <command> [...args]")
  process.exit(1)
}

const result = spawnSync(command, args, {
  stdio: "inherit",
  env: process.env,
  shell: process.platform === "win32",
})

process.exit(result.status ?? 1)
