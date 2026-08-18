const fs = require("fs");
const path = require("path");
const { parse } = require("csv-parse/sync");

// ---------- LOAD CSV ----------
const csvFile = path.join(__dirname, "../data/raw/Feats_OGL.csv");

if (!fs.existsSync(csvFile)) {
  console.error("CSV not found:", csvFile);
  process.exit(1);
}

const csv = fs.readFileSync(csvFile, "utf8");

const feats = parse(csv, {
  columns: true,
  skip_empty_lines: true,
});

console.log(`Loaded ${feats.length} feats.`);

// ---------- OUTPUT ----------
const outputDir = path.join(__dirname, "../data/feats-markdown");
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

// Binary subcategories
const subcats = [
  "teamwork",
  "critical",
  "grit",
  "style",
  "performance",
  "racial",
  "companion_familiar",
];

// ---------- HELPER FUNCTIONS ----------

// Extract prerequisites
function extractPrerequisites(feat) {
  if (feat.prerequisites && feat.prerequisites.trim() !== "") {
    return feat.prerequisites.trim();
  }
  if (!feat.fulltext) return "";
  const match = feat.fulltext.match(/Prerequisites:\s*<\/b>\s*([^<]+)/i);
  return match ? match[1].trim() : "";
}

// Extract prerequisite feats list
function extractPrerequisiteFeats(feat) {
  if (!feat.prerequisite_feats) return [];
  return feat.prerequisite_feats
    .split(",")
    .map(f => f.trim())
    .filter(Boolean)
    .map(f =>
      f.toLowerCase().replace(/[^a-z0-9]+/g, "-") // convert to slug/id
    );
}

// ---------- GROUP STORAGE ----------
const grouped = {};

// Initialize subcategory groups
for (const sub of subcats) {
  grouped[sub] = [];
}

// ---------- CLASSIFY FEATS ----------
for (const feat of feats) {
  // Determine primary + secondary categories
  const primary = feat.type && feat.type.trim() ? feat.type.trim() : "Other";
  const secondary = subcats.filter(sub => feat[sub] === "1");

  // Assign feat to subcategory groups
  if (secondary.length > 0) {
    secondary.forEach(sub => {
      grouped[sub].push({
        ...feat,
        primaryCategory: primary,
        secondaryCategories: secondary,
      });
    });
  } else {
    // No binary flag → assign to primary type
    if (!grouped[primary]) grouped[primary] = [];
    grouped[primary].push({
      ...feat,
      primaryCategory: primary,
      secondaryCategories: [],
    });
  }
}

// ---------- MARKDOWN GENERATION ----------
for (const category in grouped) {
  const list = grouped[category];
  if (list.length === 0) continue;

  let md = `# ${category.replace("_", " ")} Feats\n\n`;

  for (const feat of list) {
    const prereq = extractPrerequisites(feat);
    const prereqFeats = extractPrerequisiteFeats(feat);

    md += `## ${feat.name}\n\n`;

    // Categories at the top
    md += `**Primary Category:** ${feat.primaryCategory}\n\n`;
    if (feat.secondaryCategories.length)
      md += `**Secondary Categories:** ${feat.secondaryCategories.join(", ")}\n\n`;

    // Summary
    if (feat.description)
      md += `### Summary\n${feat.description}\n\n`;

    // Prerequisites
    if (prereq)
      md += `**Prerequisites:** ${prereq}\n\n`;

    if (prereqFeats.length)
      md += `**Prerequisite Feats:** ${prereqFeats.join(", ")}\n\n`;

    if (feat.benefit)
      md += `**Benefit:** ${feat.benefit}\n\n`;

    if (feat.normal)
      md += `**Normal:** ${feat.normal}\n\n`;

    if (feat.special)
      md += `**Special:** ${feat.special}\n\n`;

    // Story feat sections
    if (feat.goal)
      md += `### Goal\n${feat.goal}\n\n`;

    if (feat.completion_benefit)
      md += `### Completion Benefit\n${feat.completion_benefit}\n\n`;

    // Changes placeholder
    if (feat.changes)
      md += `**Changes:** ${feat.changes}\n\n`;

    // Source at the bottom
    md += `**Source:** ${feat.source || "Unknown"}\n\n`;

    md += `---\n\n`;
  }

  const filename =
    category.charAt(0).toUpperCase() + category.slice(1) + ".md";

  const file = path.join(outputDir, filename);

  fs.writeFileSync(file, md, "utf-8");

  console.log(`Created ${filename} (${list.length} feats)`);
}

console.log("✅ Done.");