import { useState, useRef, useEffect } from "react";
import { FaFilter } from "react-icons/fa";

export interface Feat {
  id: string;
  name: string;
  primaryCategory: string;
  secondaryCategories: string[];
  prerequisites?: string;
  prerequisiteFeats: string[];
  summary?: string;
  goal?: string;
  completionBenefit?: string;
  benefit?: string;
  normal?: string;
  special?: string;
  changes?: string;
  source?: string;
}

interface FeatTableProps {
  feats: Feat[];
}

export default function FeatTable({ feats }: FeatTableProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [selectedFeatId, setSelectedFeatId] = useState<string | null>(null);
  const [showFilter, setShowFilter] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const filterRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Record<string, HTMLTableRowElement | null>>({});
  const previewRef = useRef<HTMLDivElement>(null);

  const featNameMap = useRef<Map<string, Feat>>(new Map());

  const normalize = (str: string) =>
    str.toLowerCase().replace(/[-\s]+/g, " ").trim();

  // Detect screen size
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const formatCategory = (cat: string) => {
    if (!cat) return "";
    if (cat.toLowerCase() === "companion_familiar") return "Companion";
    return cat.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
  };
  const normalizeCategory = (cat: string) => formatCategory(cat).toLowerCase();

  useEffect(() => {
    if (window.location.hash) {
      const featId = window.location.hash.slice(1);
      if (feats.some(f => f.id === featId)) {
        setSelectedFeatId(featId);
      }
    }
  }, [feats]);

  const handleSelectFeat = (id: string) => {
    setSelectedFeatId(id);
    window.location.hash = id;
    const row = rowRefs.current[id];
    if (row) row.scrollIntoView({ behavior: "smooth", block: "center" });
    if (previewRef.current) previewRef.current.scrollTop = 0;
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setShowFilter(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const allCategories = Array.from(
    new Set(
      feats
        .flatMap(f => [f.primaryCategory, ...f.secondaryCategories].filter(Boolean).map(formatCategory))
    )
  ).sort();
  allCategories.unshift("All");

  useEffect(() => {
  const map = new Map<string, Feat>();
  feats.forEach(f => {
    map.set(normalize(f.name), f);
  });
  featNameMap.current = map;
  }, [feats]);

  // Precompiled regex for feat linking, allowing punctuation immediately after
  const featNameRegex = useRef<RegExp | null>(null);

  useEffect(() => {
    const names = feats
      .map(f => f.name)
      .sort((a, b) => b.length - a.length)
      .map(n =>
        n
          .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
          .replace(/-/g, "[-\\s]")
      );

    // Only match feat names followed by punctuation or the end of the string.
    // Do not allow whitespace, which was causing spaces before commas/full stops.
    featNameRegex.current = new RegExp(
      `\\b(${names.join("|")})(?=[.,;!?)]|$)`,
      "gi"
    );
  }, [feats]);


  // Replace feat names in arbitrary text with JSX links efficiently
  const linkTextWithFeats = (text?: string): React.ReactNode[] | null => {
    if (!text || !featNameRegex.current) return text ? [text] : null;

    const parts: React.ReactNode[] = [];
    let lastIndex = 0;

    text.replace(featNameRegex.current, (match, _p1, offset) => {
      if (lastIndex < offset) {
        let preceding = text.slice(lastIndex, offset);

        // Remove accidental spaces before punctuation
        preceding = preceding.replace(/\s+([.,;!?])/g, "$1");

        parts.push(preceding);
      }

      const feat = featNameMap.current.get(normalize(match));

      if (feat) {
        parts.push(
          <a
            key={offset}
            href={`#${feat.id}`}
            onClick={e => {
              e.preventDefault();
              handleSelectFeat(feat.id);
            }}
          >
            {match}
          </a>
        );
      } else {
        parts.push(match);
      }

      lastIndex = offset + match.length;
      return match;
    });

    if (lastIndex < text.length) {
      let remaining = text.slice(lastIndex);

      // Remove accidental spaces before punctuation
      remaining = remaining.replace(/\s+([.,;!?])/g, "$1");

      parts.push(remaining);
    }

    return parts;
  };

  const filteredFeats = feats.filter(f => {
    const categories = [f.primaryCategory, ...f.secondaryCategories].map(normalizeCategory);
    if (categoryFilter !== "All" && !categories.includes(categoryFilter.toLowerCase())) return false;
    const searchLower = search.toLowerCase();
    const prereqNames = f.prerequisiteFeats.map(pid => feats.find(feat => feat.id === pid)?.name ?? "").join(", ");
    return f.name.toLowerCase().includes(searchLower) ||
      (f.prerequisites ?? "").toLowerCase().includes(searchLower) ||
      prereqNames.toLowerCase().includes(searchLower);
  });

  const sortedFeats = [...filteredFeats].sort((a, b) => a.name.localeCompare(b.name));
  const selectedFeat = feats.find(f => f.id === selectedFeatId);

const renderPreview = (feat: Feat) => (
  <div>
    <h1 style={{ fontSize: 48, margin: "0 0 6px 0" }}>{feat.name}</h1>

    {feat.summary && (
      <p style={{ fontSize: 14, lineHeight: 1.6, margin: 5, fontStyle: "italic" }}>
        {linkTextWithFeats(feat.summary)}
      </p>
    )}

    {feat.prerequisites && (
      <p style={{ margin: 5 }}>
        <strong>Prerequisites: </strong>
        {linkTextWithFeats(feat.prerequisites)}
      </p>
    )}

    {feat.benefit && (
      <p style={{ margin: 5 }}>
        <strong>Benefit: </strong>
        {linkTextWithFeats(feat.benefit)}
      </p>
    )}

    {feat.goal && (
      <p style={{ margin: 5 }}>
        <strong>Goal: </strong>
        {linkTextWithFeats(feat.goal)}
      </p>
    )}

    {feat.completionBenefit && (
      <p style={{ margin: 5 }}>
        <strong>Completion Benefit: </strong>
        {linkTextWithFeats(feat.completionBenefit)}
      </p>
    )}

    {feat.normal && (
      <p style={{ margin: 5 }}>
        <strong>Normal: </strong>
        {linkTextWithFeats(feat.normal)}
      </p>
    )}

    {feat.special && (
      <p style={{ margin: 5 }}>
        <strong>Special: </strong>
        {linkTextWithFeats(feat.special)}
      </p>
    )}

    {feat.source && (
      <p style={{ margin: 5 }}>
        <strong>Source: </strong>
        {feat.source}
      </p>
    )}

    {/* ✅ ALWAYS LAST */}
    {feat.changes && (
      <div
        className="theme-admonition theme-admonition-info admonition_xJq3 alert alert--info"
        style={{ marginTop: 20 }}
      >
        <div
          className="admonitionHeading_Gvgb"
          style={{
            fontWeight: "bold",
            marginBottom: 8,
            display: "flex",
            alignItems: "center",
          }}
        >
          <span className="admonitionIcon_Rf37" style={{ marginRight: 8 }}>
            <svg viewBox="0 0 14 16">
              <path
                fillRule="evenodd"
                d="M7 2.3c3.14 0 5.7 2.56 5.7 5.7s-2.56 5.7-5.7 5.7A5.71 5.71 0 0 1 1.3 8c0-3.14 2.56-5.7 5.7-5.7zM7 1C3.14 1 0 4.14 0 8s3.14 7 7 7 7-3.14 7-7-3.14-7-7-7zm1 3H6v5h2V4zm0 6H6v2h2v-2z"
              ></path>
            </svg>
          </span>
          Changes
        </div>
        <div className="admonitionContent_BuS1">
          <p style={{ margin: 5 }}>{linkTextWithFeats(feat.changes)}</p>
        </div>
      </div>
    )}
  </div>
);

  return (
    <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", height: isMobile ? "auto" : "clamp(500px, 75vh, 800px)", gap: 16, overflow: "hidden", minWidth: 0 }}>
      {/* Sidebar */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", borderRight: isMobile ? "none" : "1px solid #ddd", paddingRight: isMobile ? 0 : 12, height: "100%", overflow: "hidden", minWidth: 200 }}>
        <input type="text" placeholder="Search feats..." value={search} onChange={e => setSearch(e.target.value)}
          style={{ width: "100%", marginBottom: 6, padding: 8, fontSize: "1rem", borderRadius: 4, border: "1px solid #ccc" }} />
        <div style={{ marginBottom: 10, fontSize: 14, color: "#555" }}>
          {sortedFeats.length} feat{sortedFeats.length !== 1 ? "s" : ""} displayed
        </div>
        <div style={{ flex: 1, overflowY: "auto", overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
            <thead style={{ position: "sticky", top: 0, zIndex: 1 }}>
              <tr style={{ borderBottom: "2px solid #ccc" }}>
                <th style={{ padding: 8, textAlign: "left" }}>Name</th>
                <th style={{ padding: 8, textAlign: "left", position: "relative" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    Feat Type
                    <button onClick={() => setShowFilter(p => !p)} style={{ background: "none", border: "none", padding: 0, margin: 0, cursor: "pointer", display: "flex", alignItems: "center", color: "inherit" }}>
                      <FaFilter size={12} />
                    </button>
                  </span>
                  {showFilter && (
                    <div ref={filterRef} style={{ position: "absolute", top: "100%", left: 0, marginTop: 4, background: "#fff", border: "1px solid #ccc", borderRadius: 4, zIndex: 10, padding: 4, minWidth: 120, boxShadow: "0 2px 6px rgba(0,0,0,0.15)" }}>
                      {allCategories.map(cat => (
                        <div key={cat} onClick={() => { setCategoryFilter(cat); setShowFilter(false); }} style={{ padding: "4px 8px", cursor: "pointer", whiteSpace: "nowrap" }}>
                          {cat}
                        </div>
                      ))}
                    </div>
                  )}
                </th>
                <th style={{ padding: 8, textAlign: "left" }}>Prerequisites</th>
              </tr>
            </thead>
            <tbody>
              {sortedFeats.map(feat => (
                <tr key={feat.id} ref={el => { rowRefs.current[feat.id] = el; }} onClick={() => handleSelectFeat(feat.id)}
                  style={{ cursor: "pointer", backgroundColor: selectedFeatId === feat.id ? "#8abb8c" : undefined }}>
                  <td style={{ padding: 6 }}>{feat.name}</td>
                  <td style={{ padding: 6 }}>
                    {[feat.primaryCategory, ...feat.secondaryCategories].filter(Boolean).map(formatCategory).join(", ")}
                  </td>
                  <td style={{ padding: 6 }}>
                    {linkTextWithFeats(feat.prerequisites) || "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Preview */}
      <div ref={previewRef} style={{ flex: 1, height: isMobile ? "400px" : "100%", overflowY: "auto", border: "2px solid #ccc", borderRadius: 6, padding: 16, lineHeight: 1.4, wordWrap: "break-word", minWidth: 0 }}>
        {selectedFeat ? renderPreview(selectedFeat) : <p>Select a feat</p>}
      </div>
    </div>
  );
}