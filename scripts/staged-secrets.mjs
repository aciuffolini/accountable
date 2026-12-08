// The pre-commit hook's secrets check: gitleaks on what's staged. It's a script rather
// than a line in lefthook.yml because on Windows lefthook hands the line to sh as one
// quoted string, and quotes inside it break.

import { spawnSync } from "node:child_process";

import { GITLEAKS_HELP } from "./checks.mjs";

const scan = spawnSync("gitleaks", ["git", "--pre-commit", "--staged", "--redact", "--no-banner", "--verbose"], {
  stdio: "inherit",
});

if (scan.error) {
  console.error(scan.error.code === "ENOENT" ? GITLEAKS_HELP : scan.error.message);
  process.exit(1);
}
process.exit(scan.status ?? 1);
