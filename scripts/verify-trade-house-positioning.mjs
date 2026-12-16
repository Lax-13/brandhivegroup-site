import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FORBIDDEN_PATTERNS = [
  /\bai[- ]native\b/i,
  /\bai[- ]powered\b/i,
  /\bai\s+company\b/i,
  /\bautonomous\s+agents?\b/i,
  /\bself-serve\s+marketplace\b/i,
];

const violations = [];

// The editorial policy lives with the existing Brand OS copy evaluator.
const verbal = {
  "banned_drift_phrases": [
    "turnkey",
    "holistic",
    "synergy",
    "world-class",
    "cutting-edge",
    "seamless",
    "one-stop shop",
    "value-add",
    "leveraging",
    "solutions provider",
    "dynamic",
    "strive",
    "passionate",
    "AI-powered",
    "revolutionary AI-powered platform",
    "AI company",
    "AI-native",
    "self-serve marketplace",
    "unlock your full potential",
    "seamless end-to-end solution",
    "game-changing",
    "best-in-class"
  ]
};
const bannedPhrases = verbal.banned_drift_phrases.map(phrase =>
  phrase.toLowerCase().replace(/[-‐‑–—]/g, " ")
);
function checkVoice(name, source) {
  const copy = source.replace(/<[^>]+>/g, " ").replace(/&nbsp;|[-‐‑–—]/g, " ")
    .replace(/\s+/g, " ").toLowerCase();
  for (const phrase of bannedPhrases) {
    if (copy.includes(phrase)) violations.push(name + ": remove " + phrase);
  }
}


const offeringPath = path.join(ROOT, "offering.json");
const offeringRaw = fs.readFileSync(offeringPath, "utf8");
checkVoice("offering.json", offeringRaw);
let offering;
try {
  offering = JSON.parse(offeringRaw);
} catch (err) {
  violations.push(`offering.json: invalid JSON (${err.message})`);
}

if (offering) {
  if (offering?.organisation?.cipc_registration !== "2023/600087/07") {
    violations.push("offering.json: missing or altered cipc_registration 2023/600087/07");
  }
  if (offering?.organisation?.csd_master_number !== "MAAA1734887") {
    violations.push("offering.json: missing or altered csd_master_number MAAA1734887");
  }
  if (offering?.regional_corridors?.anchor !== "ZA") {
    violations.push("offering.json: regional_corridors.anchor must be ZA");
  }
  const sadc = offering?.regional_corridors?.sadc_horizon || [];
  for (const code of ["NA", "BW", "ZM", "MZ"]) {
    if (!sadc.includes(code)) {
      violations.push(`offering.json: regional_corridors.sadc_horizon missing ${code}`);
    }
  }
  const corridors = (offering?.supply_partners?.international_oem_corridors || []).join(" ");
  for (const origin of ["Germany", "India", "China"]) {
    if (!corridors.includes(origin)) {
      violations.push(`offering.json: international_oem_corridors missing ${origin}`);
    }
  }
}

const htmlFiles = fs
  .readdirSync(ROOT)
  .filter((name) => name.endsWith(".html"))
  .sort();

let foundIntakeEndpoint = false;
const combinedHtml = [];

for (const name of htmlFiles) {
  const src = fs.readFileSync(path.join(ROOT, name), "utf8");
  combinedHtml.push(src);
  checkVoice(name, src);

  if (src.includes("https://intake.brandhivegroup.com/api/v1/intake/")) {
    foundIntakeEndpoint = true;
  }

  for (const re of FORBIDDEN_PATTERNS) {
    if (re.test(src)) {
      violations.push(`${name}: forbidden external label matching ${re}`);
    }
  }

  const ldBlocks = [...src.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  for (const [idx, match] of ldBlocks.entries()) {
    try {
      JSON.parse(match[1]);
    } catch (err) {
      violations.push(`${name}: invalid JSON-LD block #${idx + 1} (${err.message})`);
    }
  }
}

for (const re of FORBIDDEN_PATTERNS) {
  if (re.test(offeringRaw)) {
    violations.push(`offering.json: forbidden external label matching ${re}`);
  }
}

const allSiteText = combinedHtml.join("\n");
if (!allSiteText.includes("MAAA1734887")) {
  violations.push("HTML pages: missing CSD MAAA1734887");
}
if (!allSiteText.includes("2023/600087/07")) {
  violations.push("HTML pages: missing CIPC 2023/600087/07");
}
if (!foundIntakeEndpoint) {
  violations.push("HTML pages: missing https://intake.brandhivegroup.com/api/v1/intake/ form endpoint");
}
for (const country of ["Namibia", "Botswana", "Zambia", "Mozambique"]) {
  if (!allSiteText.includes(country)) {
    violations.push(`HTML pages: missing SADC corridor country ${country}`);
  }
}

const suppliersSrc = fs.readFileSync(path.join(ROOT, "suppliers.html"), "utf8");
for (const origin of ["Germany", "India", "China"]) {
  if (!suppliersSrc.includes(origin)) {
    violations.push(`suppliers.html: missing global OEM corridor ${origin}`);
  }
}

const agentsMd = fs.existsSync(path.join(ROOT, "AGENTS.md"))
  ? fs.readFileSync(path.join(ROOT, "AGENTS.md"), "utf8")
  : "";
if (!agentsMd.includes("Trade House Public Positioning")) {
  violations.push("AGENTS.md: missing Trade House Public Positioning rule");
}

if (violations.length) {
  console.error("Trade House positioning check failed:\n" + violations.join("\n"));
  process.exit(1);
}
console.log(`Trade House positioning check passed (${htmlFiles.length} HTML files + offering.json verified).`);
