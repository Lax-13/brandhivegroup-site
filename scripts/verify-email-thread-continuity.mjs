import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUTBOUND_PATTERNS = [
  /api\.resend\.com\/emails/i,
  /gmail\.googleapis\.com\/gmail\/v1\/users\/me\/messages\/send/i,
  /\bnodemailer\b/i,
  /@sendgrid\/mail/i,
];

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "node_modules" || entry.name === "scripts") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(html|js|mjs|ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const violations = [];
const files = walk(ROOT);
for (const file of files) {
  const rel = path.relative(ROOT, file);
  const src = fs.readFileSync(file, "utf8");
  for (const re of OUTBOUND_PATTERNS) {
    if (re.test(src) && (!/In-Reply-To/i.test(src) || !/References/i.test(src))) {
      violations.push(`${rel}: unthreaded outbound email transport (${re})`);
    }
  }
}

const agents = fs.existsSync(path.join(ROOT, "AGENTS.md"))
  ? fs.readFileSync(path.join(ROOT, "AGENTS.md"), "utf8")
  : "";
if (!agents.includes("Email Trail Continuity Rule")) {
  violations.push("AGENTS.md: missing Email Trail Continuity Rule");
}

if (violations.length) {
  console.error("Email trail continuity check failed:\n" + violations.join("\n"));
  process.exit(1);
}
console.log(`Email trail continuity check passed (${files.length} site files scanned).`);
