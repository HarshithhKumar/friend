// A cross-platform, non-destructive setup for a fresh local checkout.
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const [major, minor] = process.versions.node.split(".").map(Number);
if (!((major === 22 && minor >= 12) || major >= 24)) {
  console.error("Use Node.js 22.12+ (22.x) or 24 LTS before running setup.");
  process.exit(1);
}

const envFile = new URL("../.env", import.meta.url);
if (!existsSync(envFile)) {
  const template = readFileSync(
    new URL("../.env.example", import.meta.url),
    "utf8",
  );
  writeFileSync(
    envFile,
    template.replace(
      "GENERATE_A_RANDOM_LOCAL_SECRET",
      randomBytes(48).toString("base64url"),
    ),
    { flag: "wx", mode: 0o600 },
  );
  console.log("Created .env with a random local session secret.");
} else {
  console.log("Existing .env preserved.");
}

if (!process.argv.includes("--env-only")) {
  // Setup must never apply migrations against an existing hosted DB.
  const env = readFileSync(envFile, "utf8");
  const localUrl =
    process.env.DATABASE_URL ??
    env.match(/^DATABASE_URL\s*=\s*["']?(file:[^\r\n"']+)["']?\s*$/m)?.[1];
  if (!localUrl?.startsWith("file:")) {
    console.error(
      "Setup is for local SQLite only. Use the deployment guide for a hosted database.",
    );
    process.exit(1);
  }
  const npm = process.platform === "win32" ? "npm.cmd" : "npm";
  for (const args of [
    ["ci", "--no-audit", "--no-fund"],
    ["run", "db:deploy"],
  ]) {
    const result = spawnSync(npm, args, {
      cwd: root,
      stdio: "inherit",
      shell: process.platform === "win32",
    });
    if (result.status !== 0) process.exit(result.status ?? 1);
  }
  console.log(
    "\nSetup complete. Run npm run dev, then open http://localhost:3000.",
  );
  console.log(
    "Optional: npm run friend:demo adds local sample plans and expenses.",
  );
}
