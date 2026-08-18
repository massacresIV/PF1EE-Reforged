const fs = require("fs");
const path = require("path");

// ---------- CONFIG ----------
const markdownRoot = path.join(
  __dirname,
  "../data/feats-markdown-reforged"
);

const outputJsonFile = path.join(
  __dirname,
  "../data/feats-reforged.json"
);

if (!fs.existsSync(markdownRoot)) {
  console.error("Markdown directory not found:", markdownRoot);
  process.exit(1);
}

const feats = [];
const nameCountMap = {};

// ---------- FORMATTING ----------

const formatCategory = (name) => {
  return name
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, c => c.toUpperCase());
};


// ---------- FEAT TYPES ----------

const getFeatTypes = (fileName) => {

  switch (fileName.toLowerCase()) {

    case "martial":
      return ["Martial"];

    case "martial-styles":
      return ["Martial", "Martial Style"];

    case "critical":
      return ["Martial", "Critical"];

    default:
      return [formatCategory(fileName)];
  }
};


// ---------- MARKDOWN FILE DISCOVERY ----------

const getMarkdownFiles = (dir) => {

  let results = [];

  const entries = fs.readdirSync(dir, {
    withFileTypes: true
  });

  entries.forEach(entry => {

    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {

      results = results.concat(
        getMarkdownFiles(fullPath)
      );

    } else if (entry.name.endsWith(".md")) {

      results.push(fullPath);
    }
  });

  return results;
};


// ---------- FIND FILES ----------

const files = getMarkdownFiles(markdownRoot);


// ---------- PROCESS FILES ----------

files.forEach(filePath => {

  // Category comes from parent folder
  const category = formatCategory(
    path.basename(path.dirname(filePath))
  );

  // Feat types come from markdown filename
  const featTypes = getFeatTypes(
    path.basename(filePath, ".md")
  );

  const mdContent = fs.readFileSync(
    filePath,
    "utf-8"
  );


  // Split each feat by ---
  const entries = mdContent
    .split(/^---$/m)
    .map(e => e.trim())
    .filter(Boolean);


  // ---------- PROCESS EACH FEAT ----------

  entries.forEach(entry => {

    // --------------------------------
    // TABLE PARSING
    // --------------------------------
    //
    // Extract every <table>...</table>
    // block while leaving a marker behind
    // in the text at the exact position where
    // the table originally occurred.
    //
    const tables = [];

    let tableIndex = 0;

    const entryWithTableMarkers = entry.replace(
      /<table\b[\s\S]*?<\/table>/gi,
      table => {

        const index = tableIndex++;

        tables.push(table.trim());

        return `__FEAT_TABLE_${index}__`;
      }
    );


    const lines = entryWithTableMarkers
      .split("\n")
      .map(l => l.trim())
      .filter(Boolean);


    // ---------- DEFAULT VALUES ----------

    let name = "";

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

    let combatTrick = "";

    let currentSection = "";


    // ---------- PARSE LINES ----------

    lines.forEach(line => {

      // --------------------------------
      // FEAT NAME
      // --------------------------------

      if (line.startsWith("## ")) {

        name = line
          .slice(3)
          .trim();

        currentSection = "";

        return;
      }


      // --------------------------------
      // TABLE MARKER
      // --------------------------------
      //
      // Tables are stored separately and are
      // NOT added to Summary, Benefit, etc.
      //

      if (/^__FEAT_TABLE_\d+__$/.test(line)) {
        return;
      }


      // --------------------------------
      // INLINE FIELDS
      // --------------------------------
      //
      // These are checked BEFORE section
      // handling so that fields such as
      // **Combat Trick:** are not swallowed
      // by Summary.
      //

      if (line.startsWith("**Prerequisites:**")) {

        prerequisites = line
          .replace("**Prerequisites:**", "")
          .trim();

        currentSection = "";

        return;
      }


      if (line.startsWith("**Prerequisite Feats:**")) {

        prerequisiteFeats = line
          .replace("**Prerequisite Feats:**", "")
          .split(",")
          .map(f => f.trim())
          .filter(
            f =>
              f &&
              f.toLowerCase() !== "none"
          );

        currentSection = "";

        return;
      }


      if (line.startsWith("**Benefit:**")) {

        benefit = line
          .replace("**Benefit:**", "")
          .trim();

        currentSection = "benefit";

        return;
      }


      if (line.startsWith("**Normal:**")) {

        normal = line
          .replace("**Normal:**", "")
          .trim();

        currentSection = "";

        return;
      }


      if (line.startsWith("**Special:**")) {

        special = line
          .replace("**Special:**", "")
          .trim();

        currentSection = "";

        return;
      }


      if (line.startsWith("**Changes:**")) {

        changes = line
          .replace("**Changes:**", "")
          .trim();

        currentSection = "";

        return;
      }


      if (line.startsWith("**Source:**")) {

        source = line
          .replace("**Source:**", "")
          .trim();

        currentSection = "";

        return;
      }


      // --------------------------------
      // COMBAT TRICK
      // --------------------------------

      if (line.startsWith("**Combat Trick:**")) {

        combatTrick = line
          .replace("**Combat Trick:**", "")
          .trim();

        currentSection = "combat_trick";

        return;
      }


      // --------------------------------
      // TABLE TITLES
      // --------------------------------
      //
      // e.g.
      //
      // **Standard Potion Costs**
      //
      // These are labels for tables rather
      // than feat Summary text, so don't
      // allow them to contaminate Summary
      // or Benefit.
      //

      if (
        /^\*\*[^*]+\*\*$/.test(line) &&
        !line.startsWith("**Prerequisites:**") &&
        !line.startsWith("**Prerequisite Feats:**") &&
        !line.startsWith("**Benefit:**") &&
        !line.startsWith("**Normal:**") &&
        !line.startsWith("**Special:**") &&
        !line.startsWith("**Changes:**") &&
        !line.startsWith("**Source:**") &&
        !line.startsWith("**Combat Trick:**")
      ) {

        return;
      }


      // --------------------------------
      // SECTION HEADINGS
      // --------------------------------

      if (line.startsWith("### ")) {

        currentSection = line
          .slice(4)
          .trim()
          .toLowerCase()
          .replace(/\s+/g, "_");

        return;
      }


      // --------------------------------
      // SECTION CONTENT
      // --------------------------------

      if (currentSection === "summary") {

        summary +=
          (summary ? "\n" : "") +
          line;

        return;
      }


      if (currentSection === "goal") {

        goal +=
          (goal ? "\n" : "") +
          line;

        return;
      }


      if (currentSection === "completion_benefit") {

        completionBenefit +=
          (completionBenefit ? "\n" : "") +
          line;

        return;
      }


      // --------------------------------
      // COMBAT TRICK SECTION
      // --------------------------------

      if (
        currentSection === "combat_trick"
      ) {

        combatTrick +=
          (combatTrick ? "\n" : "") +
          line;

        return;
      }


      // --------------------------------
      // BENEFIT SECTION
      // --------------------------------
      //
      // This is important for older Markdown
      // where Benefit may span multiple lines.
      //

      if (currentSection === "benefit") {

        benefit +=
          (benefit ? "\n" : "") +
          line;

        return;
      }

    });


    // ---------- CLEAN SUMMARY ----------

    // This is a safety net for any older files
    // where Combat Trick may have been embedded
    // in Summary despite the parser above.

    if (summary.includes("**Combat Trick:**")) {

      const parts = summary.split(
        "**Combat Trick:**"
      );

      summary = parts[0].trim();

      if (!combatTrick && parts[1]) {
        combatTrick = parts[1].trim();
      }
    }


    // ---------- CLEAN TABLE MARKERS ----------

    // Remove any accidental table markers from
    // textual fields. Tables themselves remain
    // stored in `tables`.
    const cleanTableMarkers = (text) => {

      if (!text) {
        return text;
      }

      return text
        .replace(/__FEAT_TABLE_\d+__/g, "")
        .replace(/\n{2,}/g, "\n")
        .trim();
    };

    summary = cleanTableMarkers(summary);
    goal = cleanTableMarkers(goal);
    completionBenefit =
      cleanTableMarkers(completionBenefit);
    benefit = cleanTableMarkers(benefit);
    normal = cleanTableMarkers(normal);
    special = cleanTableMarkers(special);
    combatTrick = cleanTableMarkers(combatTrick);


    // ---------- GENERATE UNIQUE ID ----------

    let baseId = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");


    // Preserve old Mythic suffix behaviour
    if (
      category
        .toLowerCase()
        .includes("mythic")
    ) {

      baseId += "-mythic";
    }


    // ---------- HANDLE DUPLICATES ----------

    if (nameCountMap[baseId]) {

      nameCountMap[baseId]++;

      baseId +=
        `-${nameCountMap[baseId]}`;

    } else {

      nameCountMap[baseId] = 1;
    }


    // ---------- ADD FEAT ----------

    feats.push({
      id: baseId,
      name,

      category,
      featTypes,

      prerequisites,
      prerequisiteFeats,

      summary,
      goal,
      completionBenefit,

      benefit,
      normal,
      special,

      combatTrick,

      tables,

      changes,
      source
    });

  });

});


// ---------- WRITE JSON ----------

fs.writeFileSync(
  outputJsonFile,
  JSON.stringify(feats, null, 2),
  "utf-8"
);


console.log(
  `✅ Converted ${feats.length} feats to JSON at ${outputJsonFile}`
);