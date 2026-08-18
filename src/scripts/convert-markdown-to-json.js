const fs = require("fs");
const path = require("path");

// ---------- CONFIG ----------
const markdownDir = path.join(__dirname, "../data/feats-markdown");
const outputJsonFile = path.join(__dirname, "../data/feats.json");

if (!fs.existsSync(markdownDir)) {
  console.error("Markdown directory not found:", markdownDir);
  process.exit(1);
}

const files = fs.readdirSync(markdownDir).filter(f => f.endsWith(".md"));
const feats = [];
const nameCountMap = {}; // Track duplicate names for unique IDs

files.forEach(file => {
  const filePath = path.join(markdownDir, file);
  const mdContent = fs.readFileSync(filePath, "utf-8");

  // Split each feat by '---' separator
  const entries = mdContent.split(/^---$/m).map(e => e.trim()).filter(Boolean);

  entries.forEach(entry => {
    const lines = entry.split("\n").map(l => l.trim()).filter(Boolean);

    let name = "";
    let primaryCategory = "";
    let secondaryCategories = [];
    let prerequisites = "";
    let prerequisiteFeats = [];
    let benefit = "";
    let normal = "";
    let special = "";
    let source = "";
    let changes = "";
    let summary = "";
    let goal = "";
    let completionBenefit = "";

    let currentSection = "";

    lines.forEach(line => {
      if (line.startsWith("## ")) {
        name = line.slice(3).trim();
        currentSection = "";
      } else if (line.startsWith("**Primary Category:**")) {
        primaryCategory = line.replace("**Primary Category:**", "").trim();
      } else if (line.startsWith("**Secondary Categories:**")) {
        secondaryCategories = line
          .replace("**Secondary Categories:**", "")
          .split(",")
          .map(c => c.trim().toLowerCase())
          .filter(Boolean);
      } else if (line.startsWith("**Prerequisites:**")) {
        prerequisites = line.replace("**Prerequisites:**", "").trim();
      } else if (line.startsWith("**Prerequisite Feats:**")) {
        prerequisiteFeats = line
          .replace("**Prerequisite Feats:**", "")
          .split(",")
          .map(f => f.trim())
          .filter(Boolean);
      } else if (line.startsWith("**Benefit:**")) {
        benefit = line.replace("**Benefit:**", "").trim();
      } else if (line.startsWith("**Normal:**")) {
        normal = line.replace("**Normal:**", "").trim();
      } else if (line.startsWith("**Special:**")) {
        special = line.replace("**Special:**", "").trim();
      } else if (line.startsWith("**Changes:**")) {
        changes = line.replace("**Changes:**", "").trim();
      } else if (line.startsWith("**Source:**")) {
        source = line.replace("**Source:**", "").trim();
      } else if (line.startsWith("### ")) {
        currentSection = line.slice(4).toLowerCase().replace(/\s+/g, "_");
      } else if (currentSection) {
        if (currentSection === "summary") summary += (summary ? "\n" : "") + line;
        if (currentSection === "goal") goal += (goal ? "\n" : "") + line;
        if (currentSection === "completion_benefit") completionBenefit += (completionBenefit ? "\n" : "") + line;
      }
    });

    // Generate a unique ID
    let baseId = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    if (primaryCategory.toLowerCase().includes("mythic")) {
      baseId += "-mythic"; // Optionally tag mythic feats
    }

    // Handle duplicates
    if (nameCountMap[baseId]) {
      nameCountMap[baseId]++;
      baseId += `-${nameCountMap[baseId]}`;
    } else {
      nameCountMap[baseId] = 1;
    }

    feats.push({
      id: baseId,
      name,
      primaryCategory,
      secondaryCategories,
      prerequisites,
      prerequisiteFeats,
      summary,
      goal,
      completionBenefit,
      benefit,
      normal,
      special,
      changes,
      source
    });
  });
});

// Write JSON
fs.writeFileSync(outputJsonFile, JSON.stringify(feats, null, 2), "utf-8");
console.log(`✅ Converted ${feats.length} feats to JSON at ${outputJsonFile}`);