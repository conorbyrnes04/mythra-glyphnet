"use client";

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Sparkles, X, Download, Grid3X3, Share2 } from "lucide-react";

const ForceGraph2D = dynamic(
  () => import("react-force-graph-2d").then((m) => m.default),
  { ssr: false }
);

/**
 * MATRKA — Codex Graph Explorer
 * -------------------------------------------------------------
 * Elegant split interface to explore all 170 archetypal symbols.
 * - Left: Matrix grid of glyph tiles with PNG glyphs
 * - Right: Interactive details panel with dream interpretation
 * - Click a tile to select symbol and explore its depths
 */

// --- Types
export type SymbolEntry = {
  id?: number;
  name: string;
  slug?: string;
  category: string;
  subcategory?: string;
  symbolic_layer?: string;
  symbolic_ecosystem_role?: string;
  archetypal_role?: string;
  emotion_category?: string;
  emotion_hex?: string; // #RRGGBB
  bioregional_tags?: string[];
  related_symbols?: string[];
  shadow_aspects?: string[];
  transcendent_aspects?: string[];
  psychological_functions?: string[];
  integration_practices?: string[];
  mythic_roots?: Array<{ tradition: string; description: string } | string>;
  visual_invariants?: string[];
  poetic_description?: string;
  psychological_depth?: string;
  meaning?: string;
  cultural_variations?: string | Array<Record<string, string>>;
  dream_interpretations?: {
    positive?: string;
    challenging?: string;
    transformation?: string;
  };
  base_svg_url?: string;
  svg_paths?: {
    centerline?: string;
    fill?: string;
    stroke?: string;
  };
};

function normalizeDreamInterpretations(
  raw: SymbolEntry["dream_interpretations"] | unknown
): SymbolEntry["dream_interpretations"] {
  if (!raw) return undefined;
  if (!Array.isArray(raw)) return raw as SymbolEntry["dream_interpretations"];
  const first = raw[0];
  if (first && typeof first === "object" && !Array.isArray(first)) {
    return first as SymbolEntry["dream_interpretations"];
  }
  return undefined;
}

// --- Real codex loader
async function loadCodex(): Promise<SymbolEntry[]> {
  try {
    // Load both codex and glyph mapping
    const [codexResponse, glyphMapResponse] = await Promise.all([
      fetch('/codex/codex_enhanced.json'),
      fetch('/codex/glyph_mapping.json')
    ]);
    
    if (!codexResponse.ok) throw new Error('Failed to load codex');
    
    const data = await codexResponse.json();
    const glyphMap = glyphMapResponse.ok ? await glyphMapResponse.json() : {};
    
    // Map ALL 170 symbols with proper glyph paths
    return data.map((item: any) => {
      const glyphInfo = glyphMap[item.name];
      const glyphPath = glyphInfo?.path;
      
      return {
        id: item.id,
        name: item.name,
        slug: item.name.toLowerCase().replace(/\s+/g, "-"),
        category: item.category,
        subcategory: item.subcategory,
        symbolic_layer: item.symbolic_layer,
        archetypal_role: item.archetypal_role,
        emotion_category: item.emotion_category,
        emotion_hex: item.emotion_hex,
        symbolic_ecosystem_role: item.symbolic_ecosystem_role,
        bioregional_tags: item.bioregional_tags,
        related_symbols: item.related_symbols,
        shadow_aspects: item.shadow_aspects,
        transcendent_aspects: item.transcendent_aspects,
        psychological_functions: item.psychological_functions,
        integration_practices: item.integration_practices,
        mythic_roots: item.mythic_roots,
        visual_invariants: item.visual_invariants,
        multi_cultural_perspectives: item.multi_cultural_perspectives,
        dream_interpretations: normalizeDreamInterpretations(item.dream_interpretations),
        usage: item.usage,
        poetic_description: item.poetic_description,
        psychological_depth: item.psychological_depth,
        meaning: item.meaning,
        cultural_variations: item.cultural_variations,
        base_svg_url: glyphPath || `/assets/glyphs/placeholder.png`
      };
    });
  } catch (error) {
    console.warn('Failed to load codex, using fallback data:', error);
    return getFallbackData();
  }
}

// Fallback data in case codex doesn't load
function getFallbackData(): SymbolEntry[] {
  const sample: SymbolEntry[] = [
    {
      id: 1,
      name: "Lion",
      slug: "lion",
      category: "Animals",
      archetypal_role: "Solar King",
      emotion_category: "Majestic",
      emotion_hex: "#FFD700",
      related_symbols: ["Sun", "Crown", "Courage", "Fire"],
      mythic_roots: ["Egyptian", "Mesopotamian", "European Heraldry"],
      visual_invariants: ["mane silhouette", "regal posture", "solar association"],
      psychological_functions: ["Leadership", "Courage", "Solar consciousness"],
      shadow_aspects: ["Tyrannical rule", "Pride before fall"],
      transcendent_aspects: ["Divine authority", "Solar wisdom", "Noble heart"],
      integration_practices: ["Solar meditation", "Leadership training", "Courage building"],
      svg_paths: {
        centerline: "/assets/glyphs/animals/svg/centerline/lion.celtic.centerline.svg",
        fill: "/assets/glyphs/animals/svg/fill/lion.celtic.fill.svg",
        stroke: "/assets/glyphs/animals/svg/stroke/lion.celtic.stroke.svg"
      }
    },
    {
      id: 2,
      name: "Eagle",
      slug: "eagle",
      category: "Animals",
      archetypal_role: "Seer",
      emotion_category: "Majestic",
      emotion_hex: "#F5A623",
      related_symbols: ["Sun", "Sky", "Clarity"],
      mythic_roots: ["Roman", "Andean", "Native American"],
      visual_invariants: ["spread wings", "spiral flight", "mountain perch"],
      psychological_functions: ["Higher perspective", "Clear vision", "Spiritual ascension"],
      shadow_aspects: ["Aloofness", "Predatory nature"],
      transcendent_aspects: ["Divine messenger", "Solar wisdom"],
      integration_practices: ["Meditation on heights", "Vision quests", "Clarity rituals"],
      svg_paths: {
        centerline: "/assets/glyphs/animals/svg/centerline/eagle.celtic.centerline.svg",
        fill: "/assets/glyphs/animals/svg/fill/eagle.celtic.fill.svg",
        stroke: "/assets/glyphs/animals/svg/stroke/eagle.celtic.stroke.svg"
      }
    },
    {
      id: 3,
      name: "Fire",
      slug: "fire",
      category: "Elements",
      archetypal_role: "Transformer",
      emotion_category: "Passionate",
      emotion_hex: "#E74C3C",
      related_symbols: ["Dragon", "Phoenix", "Sun"],
      mythic_roots: ["Greek Prometheus", "Vedic Agni", "Celtic Brigid"],
      visual_invariants: ["upward flames", "triangular form", "radiant energy"],
      psychological_functions: ["Transformation", "Passion", "Purification"],
      shadow_aspects: ["Destructive rage", "Consuming desire"],
      transcendent_aspects: ["Sacred flame", "Divine spark"],
      integration_practices: ["Candle meditation", "Fire ceremonies", "Passion work"],
      svg_paths: {
        centerline: "/assets/glyphs/elements/svg/centerline/fire.celtic.centerline.svg",
        fill: "/assets/glyphs/elements/svg/fill/fire.celtic.fill.svg",
        stroke: "/assets/glyphs/elements/svg/stroke/fire.celtic.stroke.svg"
      }
    },
    {
      id: 4,
      name: "Water",
      slug: "water",
      category: "Elements",
      archetypal_role: "Purifier",
      emotion_category: "Flowing",
      emotion_hex: "#3BA7FF",
      related_symbols: ["Moon", "Whale", "Flow"],
      mythic_roots: ["Celtic wells", "Hindu Ganga", "Taoist flow"],
      visual_invariants: ["wave curve", "droplet", "flowing lines"],
      psychological_functions: ["Emotional flow", "Adaptation", "Cleansing"],
      shadow_aspects: ["Overwhelming floods", "Stagnation"],
      transcendent_aspects: ["Source of life", "Cosmic flow"],
      integration_practices: ["Water rituals", "Flow meditation", "Emotional release"],
      svg_paths: {
        centerline: "/assets/glyphs/elements/svg/centerline/water.celtic.centerline.svg",
        fill: "/assets/glyphs/elements/svg/fill/water.celtic.fill.svg",
        stroke: "/assets/glyphs/elements/svg/stroke/water.celtic.stroke.svg"
      }
    },
    {
      id: 5,
      name: "Bear",
      slug: "bear",
      category: "Animals",
      archetypal_role: "Protector",
      emotion_category: "Grounded",
      emotion_hex: "#C97E5B",
      related_symbols: ["Forest", "Strength", "Hibernation"],
      mythic_roots: ["Celtic", "Siberian", "Native American"],
      visual_invariants: ["broad stance", "den/cave motif", "protective posture"],
      psychological_functions: ["Protection", "Grounding", "Healing retreat"],
      shadow_aspects: ["Overprotection", "Aggressive territory"],
      transcendent_aspects: ["Earth wisdom", "Healing power"],
      integration_practices: ["Grounding exercises", "Protective visualization", "Seasonal retreat"],
      svg_paths: {
        centerline: "/assets/glyphs/animals/svg/centerline/bear.celtic.centerline.svg",
        fill: "/assets/glyphs/animals/svg/fill/bear.celtic.fill.svg",
        stroke: "/assets/glyphs/animals/svg/stroke/bear.celtic.stroke.svg"
      }
    },
    {
      id: 6,
      name: "Dragon",
      slug: "dragon",
      category: "Mythic",
      archetypal_role: "Guardian",
      emotion_category: "Powerful",
      emotion_hex: "#8E44AD",
      related_symbols: ["Fire", "Treasure", "Wisdom"],
      mythic_roots: ["Chinese", "European", "Celtic"],
      visual_invariants: ["serpentine body", "flame breath", "treasure guarding"],
      psychological_functions: ["Power integration", "Wisdom keeper", "Transformation"],
      shadow_aspects: ["Destructive power", "Hoarding"],
      transcendent_aspects: ["Ancient wisdom", "Elemental mastery"],
      integration_practices: ["Power meditation", "Wisdom seeking", "Treasure sharing"],
      svg_paths: {
        centerline: "/assets/glyphs/animals/svg/centerline/dragon.celtic.centerline.svg",
        fill: "/assets/glyphs/animals/svg/fill/dragon.celtic.fill.svg",
        stroke: "/assets/glyphs/animals/svg/stroke/dragon.celtic.stroke.svg"
      }
    }
  ];
  
  return sample.map(s => ({
    ...s,
    slug: s.slug || s.name.toLowerCase().replace(/\s+/g, "-"),
    base_svg_url: s.svg_paths?.fill || s.svg_paths?.stroke // Default to fill SVG (best quality)
  }));
}

// --- Multi-layer graph building (weighted by relation *kind*)
export type RelationLayerKey =
  | "explicit_related"
  | "related_affinity"
  | "same_category"
  | "same_subcategory"
  | "shared_bioregion"
  | "shared_tradition"
  | "same_archetypal_role"
  | "same_ecosystem_role"
  | "same_symbolic_layer"
  | "same_emotion"
  | "textual_mention";

const RELATION_LAYER_META: Record<
  RelationLayerKey,
  { label: string; baseWeight: number; color: string }
> = {
  explicit_related: { label: "Codex cross-links", baseWeight: 1, color: "#fbbf24" },
  related_affinity: { label: "Shared “related” neighbors", baseWeight: 0.55, color: "#f59e0b" },
  same_category: { label: "Same category", baseWeight: 0.14, color: "#60a5fa" },
  same_subcategory: { label: "Same subcategory", baseWeight: 0.2, color: "#818cf8" },
  shared_bioregion: { label: "Shared bioregion tags", baseWeight: 0.38, color: "#34d399" },
  shared_tradition: { label: "Shared mythic tradition", baseWeight: 0.42, color: "#c084fc" },
  same_archetypal_role: { label: "Same archetypal role", baseWeight: 0.32, color: "#f472b6" },
  same_ecosystem_role: { label: "Same ecosystem role", baseWeight: 0.3, color: "#fb7185" },
  same_symbolic_layer: { label: "Same symbolic layer", baseWeight: 0.16, color: "#94a3b8" },
  same_emotion: { label: "Same emotion tone", baseWeight: 0.22, color: "#fcd34d" },
  textual_mention: { label: "Named in text fields", baseWeight: 0.26, color: "#2dd4bf" },
};

type GraphNode = Omit<SymbolEntry, "id"> & {
  id: string;
  idKey: string;
  x?: number;
  y?: number;
};

export type MultiLink = {
  source: string;
  target: string;
  strengths: Partial<Record<RelationLayerKey, number>>;
};

function normKey(s?: string) {
  return (s || "").trim().toLowerCase();
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (!a.size && !b.size) return 0;
  let inter = 0;
  a.forEach((x) => {
    if (b.has(x)) inter++;
  });
  const union = a.size + b.size - inter || 1;
  return inter / union;
}

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function wordMention(haystack: string, name: string): boolean {
  if (!name || name.length < 2) return false;
  const re = new RegExp(`\\b${escapeRe(name)}\\b`, "i");
  return re.test(haystack);
}

function buildSearchableText(n: {
  poetic_description?: string;
  psychological_depth?: string;
  meaning?: string;
  psychological_functions?: string[];
  shadow_aspects?: string[];
  transcendent_aspects?: string[];
}): string {
  const chunks: string[] = [
    n.poetic_description || "",
    n.psychological_depth || "",
    n.meaning || "",
    ...(n.psychological_functions || []),
    ...(n.shadow_aspects || []),
    ...(n.transcendent_aspects || []),
  ];
  return chunks.join("\n").toLowerCase();
}

function bump(
  map: Map<string, Partial<Record<RelationLayerKey, number>>>,
  a: string,
  b: string,
  layer: RelationLayerKey,
  amount: number
) {
  if (a === b || amount <= 0) return;
  const k = a < b ? `${a}||${b}` : `${b}||${a}`;
  const cur = map.get(k) || {};
  cur[layer] = Math.max(cur[layer] || 0, amount);
  map.set(k, cur);
}

const ALL_LAYER_KEYS = Object.keys(RELATION_LAYER_META) as RelationLayerKey[];

function defaultLayerToggles(): Record<RelationLayerKey, boolean> {
  return Object.fromEntries(ALL_LAYER_KEYS.map((k) => [k, true])) as Record<
    RelationLayerKey,
    boolean
  >;
}

function linkVisibleStrength(
  strengths: Partial<Record<RelationLayerKey, number>>,
  enabled: Record<RelationLayerKey, boolean>
): { total: number; primary: RelationLayerKey | null } {
  let total = 0;
  let primary: RelationLayerKey | null = null;
  let best = 0;
  for (const key of ALL_LAYER_KEYS) {
    if (!enabled[key]) continue;
    const v = strengths[key];
    if (typeof v !== "number" || v <= 0) continue;
    total += v;
    if (v > best) {
      best = v;
      primary = key;
    }
  }
  return { total, primary };
}

function buildMultiRelGraph(
  entries: SymbolEntry[],
  relatedJaccardMin = 0.14
): { nodes: GraphNode[]; rawLinks: MultiLink[] } {
  const byName = new Map<string, GraphNode>();
  const nodes: GraphNode[] = entries.map((e) => {
    const idKey = (e.slug || normKey(e.name)).replace(/\s+/g, "-");
    const n: GraphNode = { ...e, idKey, id: idKey };
    byName.set(normKey(e.name), n);
    return n;
  });

  const textById = new Map(nodes.map((n) => [n.id, buildSearchableText(n)]));
  const pairMap = new Map<string, Partial<Record<RelationLayerKey, number>>>();

  const M = RELATION_LAYER_META;

  for (const n of nodes) {
    for (const rs of n.related_symbols || []) {
      const m = byName.get(normKey(rs));
      if (m) bump(pairMap, n.id, m.id, "explicit_related", M.explicit_related.baseWeight);
    }
  }

  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i];
      const b = nodes[j];

      const rsA = new Set((a.related_symbols || []).map(normKey).filter(Boolean));
      const rsB = new Set((b.related_symbols || []).map(normKey).filter(Boolean));
      const jacRs = jaccard(rsA, rsB);
      if (jacRs >= relatedJaccardMin) {
        bump(
          pairMap,
          a.id,
          b.id,
          "related_affinity",
          M.related_affinity.baseWeight * jacRs
        );
      }

      if (normKey(a.category) && normKey(a.category) === normKey(b.category)) {
        bump(pairMap, a.id, b.id, "same_category", M.same_category.baseWeight);
      }
      if (
        a.subcategory &&
        b.subcategory &&
        normKey(a.subcategory) === normKey(b.subcategory)
      ) {
        bump(pairMap, a.id, b.id, "same_subcategory", M.same_subcategory.baseWeight);
      }

      const bioA = new Set((a.bioregional_tags || []).map(normKey).filter(Boolean));
      const bioB = new Set((b.bioregional_tags || []).map(normKey).filter(Boolean));
      const jb = jaccard(bioA, bioB);
      if (jb > 0) {
        bump(
          pairMap,
          a.id,
          b.id,
          "shared_bioregion",
          M.shared_bioregion.baseWeight * jb
        );
      }

      const trA = new Set(
        (a.mythic_roots || []).map((r: { tradition?: string } | string) =>
          normKey(typeof r === "string" ? r : r.tradition)
        ).filter(Boolean)
      );
      const trB = new Set(
        (b.mythic_roots || []).map((r: { tradition?: string } | string) =>
          normKey(typeof r === "string" ? r : r.tradition)
        ).filter(Boolean)
      );
      const jt = jaccard(trA, trB);
      if (jt > 0) {
        bump(
          pairMap,
          a.id,
          b.id,
          "shared_tradition",
          M.shared_tradition.baseWeight * jt
        );
      }

      if (
        a.archetypal_role &&
        b.archetypal_role &&
        normKey(a.archetypal_role) === normKey(b.archetypal_role)
      ) {
        bump(
          pairMap,
          a.id,
          b.id,
          "same_archetypal_role",
          M.same_archetypal_role.baseWeight
        );
      }
      if (
        a.symbolic_ecosystem_role &&
        b.symbolic_ecosystem_role &&
        normKey(a.symbolic_ecosystem_role) === normKey(b.symbolic_ecosystem_role)
      ) {
        bump(
          pairMap,
          a.id,
          b.id,
          "same_ecosystem_role",
          M.same_ecosystem_role.baseWeight
        );
      }
      if (
        a.symbolic_layer &&
        b.symbolic_layer &&
        normKey(a.symbolic_layer) === normKey(b.symbolic_layer)
      ) {
        bump(
          pairMap,
          a.id,
          b.id,
          "same_symbolic_layer",
          M.same_symbolic_layer.baseWeight
        );
      }
      if (
        a.emotion_category &&
        b.emotion_category &&
        normKey(a.emotion_category) === normKey(b.emotion_category)
      ) {
        bump(pairMap, a.id, b.id, "same_emotion", M.same_emotion.baseWeight);
      }

      const ta = textById.get(a.id) || "";
      const tb = textById.get(b.id) || "";
      if (wordMention(ta, b.name) || wordMention(tb, a.name)) {
        bump(pairMap, a.id, b.id, "textual_mention", M.textual_mention.baseWeight);
      }
    }
  }

  const rawLinks: MultiLink[] = Array.from(pairMap.entries()).map(([key, strengths]) => {
    const [s, t] = key.split("||");
    return { source: s, target: t, strengths };
  });

  return { nodes, rawLinks };
}

// Using imported InlineSVG component with enhanced stroke rendering

// --- Glyph Matrix Component
function GlyphMatrix({ symbols, selectedSymbol, onSelect }: { 
  symbols: SymbolEntry[]; 
  selectedSymbol: SymbolEntry | null;
  onSelect: (symbol: SymbolEntry) => void;
}) {
  const [imageErrors, setImageErrors] = React.useState<Set<string>>(new Set());
  
  const handleImageError = (slug: string) => {
    setImageErrors(prev => new Set(prev).add(slug));
  };
  
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 p-6">
      {symbols.map(s => {
        const hasImageError = imageErrors.has(s.slug || '');
        return (
          <button
            key={s.slug}
            onClick={() => onSelect(s)}
            className={`glyph-tile group rounded-2xl border backdrop-blur-sm p-4 text-left transition-all duration-300 ${
              selectedSymbol?.slug === s.slug 
                ? 'bg-amber-950/40 border-amber-600/60 ring-2 ring-amber-500/50 shadow-xl shadow-amber-900/20' 
                : 'bg-gray-900/40 border-gray-800/50 hover:bg-gray-800/60 hover:border-amber-700/40 hover:shadow-lg hover:shadow-amber-900/10 hover:scale-[1.02]'
            }`}
          >
            <div 
              className="aspect-square rounded-xl grid place-items-center border-2 bg-gradient-to-br from-black to-gray-950 shadow-inner"
              style={{ borderColor: s.emotion_hex || "#d6d3d1" }}
            >
              {!hasImageError && s.base_svg_url ? (
                <img
                  src={s.base_svg_url}
                  alt={s.name}
                  className="w-full h-full object-contain p-2"
                  onError={() => handleImageError(s.slug || '')}
                />
              ) : (
                <div className="text-amber-400/50 text-center font-bold text-2xl">
                  {s.name.slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>
            <div className="mt-3 space-y-1">
              <div className="text-sm font-semibold text-amber-200">{s.name}</div>
              <Badge variant="outline" className="text-xs py-0.5 px-2 text-amber-400/80 border-amber-600/50">
                {s.category}
              </Badge>
            </div>
          </button>
        );
      })}
    </div>
  );
}

function categoryColor(category: string | undefined): string {
  const c = (category || "").toLowerCase();
  const palette: Record<string, string> = {
    animal: "#fbbf24",
    animals: "#fbbf24",
    mythic: "#c084fc",
    element: "#38bdf8",
    elements: "#38bdf8",
    celestial: "#fde047",
    plant: "#4ade80",
    deity: "#f472b6",
    deities: "#f472b6",
    abstract: "#94a3b8",
    object: "#fb923c",
    place: "#2dd4bf",
  };
  for (const [k, v] of Object.entries(palette)) {
    if (c.includes(k)) return v;
  }
  let h = 0;
  for (let i = 0; i < c.length; i++) h = (h * 31 + c.charCodeAt(i)) >>> 0;
  const hue = h % 360;
  return `hsl(${hue}, 65%, 58%)`;
}

// --- Main Component
export default function MatrkaExplorer() {
  const fgRef = useRef<any>(null);
  const graphWrapRef = useRef<HTMLDivElement | null>(null);
  const [graphSize, setGraphSize] = useState({ w: 600, h: 500 });

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [relatedJaccardMin] = useState(0.14);
  const [layerOn, setLayerOn] = useState<Record<RelationLayerKey, boolean>>(defaultLayerToggles);
  const [minLinkStrength, setMinLinkStrength] = useState(0.08);
  const [all, setAll] = useState<SymbolEntry[]>([]);
  const [active, setActive] = useState<SymbolEntry | null>(null);
  const [view, setView] = useState<"matrix" | "graph">("matrix");

  useEffect(() => {
    loadCodex().then((entries) => setAll(entries));
  }, []);

  useLayoutEffect(() => {
    const el = graphWrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      setGraphSize({ w: Math.max(320, r.width), h: Math.max(360, r.height) });
    });
    ro.observe(el);
    const r = el.getBoundingClientRect();
    setGraphSize({ w: Math.max(320, r.width), h: Math.max(360, r.height) });
    return () => ro.disconnect();
  }, [view]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = all;
    if (q) {
      list = list.filter((e) =>
        [e.name, e.category, e.archetypal_role, ...(e.mythic_roots || [])].some((x) =>
          typeof x === "string"
            ? x.toLowerCase().includes(q)
            : (x as { tradition?: string })?.tradition?.toLowerCase().includes(q)
        )
      );
    }
    if (category) {
      list = list.filter((e) => e.category.toLowerCase() === category.toLowerCase());
    }
    list.sort((a, b) => {
      const categoryCompare = (a.category || "").localeCompare(b.category || "");
      if (categoryCompare !== 0) return categoryCompare;
      return (a.name || "").localeCompare(b.name || "");
    });
    return list;
  }, [all, query, category]);

  const { graphNodes, graphLinks, linkStats } = useMemo(() => {
    const { nodes, rawLinks } = buildMultiRelGraph(filtered, relatedJaccardMin);
    const links = rawLinks
      .map((l) => {
        const { total, primary } = linkVisibleStrength(l.strengths, layerOn);
        return { ...l, __total: total, __primary: primary };
      })
      .filter((l) => l.__total >= minLinkStrength);
    return {
      graphNodes: nodes,
      graphLinks: links,
      linkStats: { nNodes: nodes.length, nLinks: links.length, raw: rawLinks.length },
    };
  }, [filtered, relatedJaccardMin, layerOn, minLinkStrength]);

  useEffect(() => {
    if (view !== "graph" || !fgRef.current) return;
    const t = window.setTimeout(() => {
      try {
        fgRef.current?.zoomToFit?.(400, 24);
      } catch {
        /* ignore */
      }
    }, 450);
    return () => window.clearTimeout(t);
  }, [view, graphNodes.length, graphLinks.length, minLinkStrength]);

  const onSymbolSelect = (symbol: SymbolEntry) => {
    setActive(symbol);
  };

  const onNodeClick = (n: GraphNode) => {
    const sym = filtered.find((s) => (s.slug || normKey(s.name)).replace(/\s+/g, "-") === n.id);
    if (sym) {
      setActive(sym);
      try {
        fgRef.current?.centerAt(n.x, n.y, 500);
      } catch {
        /* ignore */
      }
    }
  };

  const categories = Array.from(new Set(all.map((a) => a.category))).filter(Boolean);

  return (
    <div className="w-full h-screen bg-gradient-to-br from-gray-950 via-black to-gray-900 text-amber-100">
      {/* Header */}
      <div className="border-b border-amber-900/20 bg-black/60 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-5">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <Sparkles className="w-7 h-7 text-amber-500" />
              <h1 className="text-3xl font-bold bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent">
                Dream Codex
              </h1>
            </div>
            
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex rounded-lg border border-amber-900/40 overflow-hidden">
                <Button
                  type="button"
                  variant={view === "matrix" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setView("matrix")}
                  className={
                    view === "matrix"
                      ? "rounded-none bg-amber-600 text-black hover:bg-amber-500"
                      : "rounded-none text-amber-300/80 hover:bg-amber-950/60"
                  }
                >
                  <Grid3X3 className="w-4 h-4 mr-1.5" />
                  Grid
                </Button>
                <Button
                  type="button"
                  variant={view === "graph" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setView("graph")}
                  className={
                    view === "graph"
                      ? "rounded-none bg-amber-600 text-black hover:bg-amber-500"
                      : "rounded-none text-amber-300/80 hover:bg-amber-950/60"
                  }
                >
                  <Share2 className="w-4 h-4 mr-1.5" />
                  Web
                </Button>
              </div>
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-amber-500/70" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search 170 symbols..."
                  className="pl-10 w-72 bg-gray-900/60 border-amber-800/30 text-amber-100 placeholder:text-amber-700/50 focus:border-amber-600/50"
                />
              </div>
              
              <div className="text-sm font-medium text-amber-500/70 bg-amber-950/30 px-3 py-2 rounded-lg border border-amber-900/30">
                {filtered.length} / {all.length || "—"}
              </div>
            </div>
          </div>
          
          {/* Filters */}
          <div className="flex items-center gap-3">
            <div className="flex flex-wrap gap-2">
              {categories.slice(0, 8).map(cat => (
                <Badge
                  key={cat}
                  variant={category === cat ? "default" : "outline"}
                  className={`cursor-pointer transition-all ${
                    category === cat 
                      ? 'bg-amber-600 text-black border-amber-600 hover:bg-amber-500' 
                      : 'text-amber-400/70 border-amber-800/40 hover:bg-amber-950/50 hover:border-amber-600/50'
                  }`}
                  onClick={() => setCategory(category === cat ? null : cat)}
                >
                  {cat}
                </Badge>
              ))}
              {query || category ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { setQuery(""); setCategory(null); }}
                  className="text-amber-500/70 hover:text-amber-400 hover:bg-amber-950/50 h-6"
                >
                  <X className="w-3 h-3 mr-1" />
                  Clear
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="h-[calc(100vh-140px)] flex">
        {/* Left Panel - Matrix or Graph */}
        <div className="flex-1 relative flex flex-col min-h-0">
          {view === "matrix" ? (
            <ScrollArea className="h-full flex-1">
              <GlyphMatrix symbols={filtered} selectedSymbol={active} onSelect={onSymbolSelect} />
            </ScrollArea>
          ) : (
            <div className="flex-1 flex flex-col min-h-0 m-3 gap-3">
              <div className="flex flex-wrap gap-3 items-center rounded-xl border border-amber-900/35 bg-black/50 px-4 py-3 text-xs text-amber-200/90">
                <span className="font-semibold text-amber-400 uppercase tracking-wide shrink-0">
                  Relation layers
                </span>
                <div className="flex flex-wrap gap-x-3 gap-y-2 flex-1">
                  {ALL_LAYER_KEYS.map((key) => (
                    <label
                      key={key}
                      className="inline-flex items-center gap-1.5 cursor-pointer select-none hover:text-amber-100"
                    >
                      <input
                        type="checkbox"
                        checked={layerOn[key]}
                        onChange={(e) =>
                          setLayerOn((prev) => ({ ...prev, [key]: e.target.checked }))
                        }
                        className="accent-amber-500 rounded border-amber-800"
                      />
                      <span
                        className="inline-block w-2 h-2 rounded-full shrink-0"
                        style={{ background: RELATION_LAYER_META[key].color }}
                        title={RELATION_LAYER_META[key].label}
                      />
                      <span>{RELATION_LAYER_META[key].label}</span>
                    </label>
                  ))}
                </div>
                <label className="flex items-center gap-2 shrink-0 whitespace-nowrap">
                  Min strength
                  <input
                    type="range"
                    min={0.02}
                    max={0.55}
                    step={0.02}
                    value={minLinkStrength}
                    onChange={(e) => setMinLinkStrength(Number(e.target.value))}
                    className="w-28 accent-amber-500"
                  />
                  <span className="text-amber-500/80 tabular-nums w-10">{minLinkStrength.toFixed(2)}</span>
                </label>
              </div>
              <div
                ref={graphWrapRef}
                className="flex-1 min-h-[400px] rounded-xl border border-amber-900/30 bg-gradient-to-b from-gray-950 to-black overflow-hidden relative"
              >
                {graphNodes.length === 0 ? (
                  <div className="absolute inset-0 grid place-items-center text-amber-400/70 text-sm">
                    No symbols match filters.
                  </div>
                ) : (
                  <ForceGraph2D
                    ref={fgRef}
                    width={graphSize.w}
                    height={graphSize.h}
                    graphData={{ nodes: graphNodes as object[], links: graphLinks as object[] }}
                    nodeId="id"
                    nodeLabel={(n: object) => (n as GraphNode).name}
                    nodeVal={() => 2.2}
                    nodeColor={(n: object) => {
                      const node = n as GraphNode;
                      if (
                        node.emotion_hex &&
                        /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(node.emotion_hex)
                      ) {
                        return node.emotion_hex;
                      }
                      return categoryColor(node.category);
                    }}
                    nodeCanvasObjectMode={() => "after"}
                    nodeCanvasObject={(n: object, ctx: CanvasRenderingContext2D, gs: number) => {
                      const node = n as GraphNode & { x?: number; y?: number };
                      if (node.x == null || node.y == null) return;
                      const label = node.name;
                      const fontSize = Math.max(10 / gs, 8);
                      ctx.font = `${fontSize}px ui-sans-serif, system-ui, sans-serif`;
                      ctx.textAlign = "center";
                      ctx.textBaseline = "top";
                      const activeId = active
                        ? (active.slug || normKey(active.name)).replace(/\s+/g, "-")
                        : null;
                      const isSel = node.id === activeId;
                      if (isSel) {
                        ctx.fillStyle = "rgba(251, 191, 36, 0.95)";
                      } else {
                        ctx.fillStyle = "rgba(254, 243, 199, 0.85)";
                      }
                      ctx.fillText(label, node.x, node.y + 6 / gs);
                    }}
                    linkWidth={(l: object) => {
                      const link = l as MultiLink & { __total?: number };
                      const w = link.__total ?? 0;
                      return Math.max(0.35, Math.min(5, w * 3.2));
                    }}
                    linkColor={(l: object) => {
                      const link = l as MultiLink & { __primary?: RelationLayerKey | null };
                      const p = link.__primary;
                      const hex = p ? RELATION_LAYER_META[p].color : "#78716c";
                      return hex;
                    }}
                    linkDirectionalParticles={0}
                    onNodeClick={(n: object) => onNodeClick(n as GraphNode)}
                    cooldownTicks={120}
                    d3VelocityDecay={0.22}
                  />
                )}
                <div className="pointer-events-none absolute bottom-2 left-3 text-[11px] text-amber-500/70">
                  {linkStats.nNodes} nodes · {linkStats.nLinks} edges (after filters) ·{" "}
                  {linkStats.raw} pairwise scores
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel - Details */}
        <div className="w-96 border-l border-amber-900/20 bg-black/40 backdrop-blur-xl">
          <Card className="h-full rounded-none bg-transparent border-none">
            <CardHeader className="pb-4 border-b border-amber-900/20">
              <CardTitle className="text-2xl flex items-center gap-2 bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent">
                {active ? active.name : "Select a Symbol"}
              </CardTitle>
              {active && (
                <div className="text-xs text-amber-500/60 mt-1">
                  {active.category}
                </div>
              )}
            </CardHeader>
            <CardContent className="h-[calc(100%-80px)]">
              {active ? (
                <ScrollArea className="h-full pr-4">
                  <div className="space-y-4">
                    {active.base_svg_url && (
                      <div className="rounded-2xl border-2 border-amber-600/40 bg-gradient-to-br from-black to-gray-950 p-8 mb-6 flex items-center justify-center shadow-lg shadow-amber-900/10">
                        <img
                          src={active.base_svg_url}
                          alt={active.name}
                          className="w-48 h-48 object-contain"
                          onError={(e) => console.error('Image load error:', active.base_svg_url, e)}
                        />
                      </div>
                    )}

                    <Tabs defaultValue="dreams" className="w-full">
                      <TabsList className="grid grid-cols-4 bg-gray-900/60 border border-amber-900/30 p-1">
                        <TabsTrigger 
                          value="dreams" 
                          className="data-[state=active]:bg-amber-600 data-[state=active]:text-black text-amber-400/70 transition-all"
                        >
                          Dreams
                        </TabsTrigger>
                        <TabsTrigger 
                          value="learn" 
                          className="data-[state=active]:bg-amber-600 data-[state=active]:text-black text-amber-400/70 transition-all"
                        >
                          Roots
                        </TabsTrigger>
                        <TabsTrigger 
                          value="practice" 
                          className="data-[state=active]:bg-amber-600 data-[state=active]:text-black text-amber-400/70 transition-all"
                        >
                          Practice
                        </TabsTrigger>
                        <TabsTrigger 
                          value="psyche" 
                          className="data-[state=active]:bg-amber-600 data-[state=active]:text-black text-amber-400/70 transition-all"
                        >
                          Psyche
                        </TabsTrigger>
                      </TabsList>

                      <TabsContent value="dreams" className="pt-4 space-y-4">
                        {active.dream_interpretations && (
                          <div className="space-y-3">
                            <div className="text-xs uppercase tracking-wide text-amber-400 font-semibold">
                              Dream Interpretations
                            </div>
                            {active.dream_interpretations.positive && (
                              <div className="space-y-2">
                                <div className="text-sm font-medium text-green-400">✧ Positive</div>
                                <p className="text-sm text-amber-200 leading-relaxed">{active.dream_interpretations.positive}</p>
                              </div>
                            )}
                            {active.dream_interpretations.challenging && (
                              <div className="space-y-2">
                                <div className="text-sm font-medium text-orange-400">⚠ Challenging</div>
                                <p className="text-sm text-amber-200 leading-relaxed">{active.dream_interpretations.challenging}</p>
                              </div>
                            )}
                            {active.dream_interpretations.transformation && (
                              <div className="space-y-2">
                                <div className="text-sm font-medium text-purple-400">⟡ Transformation</div>
                                <p className="text-sm text-amber-200 leading-relaxed">{active.dream_interpretations.transformation}</p>
                              </div>
                            )}
                          </div>
                        )}
                        {active.poetic_description && (
                          <div className="space-y-2 mt-4 pt-4 border-t border-gray-700">
                            <div className="text-xs uppercase tracking-wide text-amber-400 font-semibold">
                              Poetic Essence
                            </div>
                            <p className="text-sm text-amber-200 leading-relaxed italic">{active.poetic_description}</p>
                          </div>
                        )}
                      </TabsContent>

                      <TabsContent value="learn" className="pt-4 space-y-4">
                        {active.mythic_roots && Array.isArray(active.mythic_roots) && active.mythic_roots.length > 0 && (
                          <div className="space-y-3">
                            <div className="text-xs uppercase tracking-wide text-amber-400 font-semibold">
                              Mythic Roots
                            </div>
                            {active.mythic_roots.map((root: any, idx: number) => (
                              <div key={idx} className="space-y-1">
                                <div className="text-xs font-semibold text-amber-500">{root.tradition || root}</div>
                                {root.description && (
                                  <p className="text-sm text-amber-200 leading-relaxed">{root.description}</p>
                                )}
                                {typeof root === 'string' && (
                                  <p className="text-sm text-amber-200 leading-relaxed">{root}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                        {active.psychological_depth && (
                          <div className="space-y-2">
                            <div className="text-xs uppercase tracking-wide text-amber-400 font-semibold">
                              Psychological Depth
                            </div>
                            <p className="text-sm text-amber-200 leading-relaxed">{active.psychological_depth}</p>
                          </div>
                        )}
                        {active.related_symbols && Array.isArray(active.related_symbols) && active.related_symbols.length > 0 && (
                          <div className="space-y-2">
                            <div className="text-xs uppercase tracking-wide text-amber-400 font-semibold">
                              Related Symbols
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {active.related_symbols.map((sym, idx) => (
                                <span key={idx} className="px-2 py-1 bg-gray-800 rounded text-xs text-amber-300 border border-amber-600/30">
                                  {sym}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </TabsContent>

                      <TabsContent value="practice" className="pt-4 space-y-4">
                        {active.integration_practices && Array.isArray(active.integration_practices) && active.integration_practices.length > 0 && (
                          <div className="space-y-2">
                            <div className="text-xs uppercase tracking-wide text-amber-400 font-semibold">
                              Integration Practices
                            </div>
                            <ul className="space-y-2">
                              {active.integration_practices.map((practice, idx) => (
                                <li key={idx} className="text-sm text-amber-200 flex items-start gap-2">
                                  <span className="text-amber-400 mt-1">✦</span>
                                  <span>{practice}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {active.cultural_variations && (
                          <div className="space-y-2">
                            <div className="text-xs uppercase tracking-wide text-amber-400 font-semibold">
                              Cultural Variations
                            </div>
                            {typeof active.cultural_variations === 'string' ? (
                              <p className="text-sm text-amber-200 leading-relaxed">{active.cultural_variations}</p>
                            ) : Array.isArray(active.cultural_variations) ? (
                              <div className="space-y-2">
                                {active.cultural_variations.map((variation: any, idx: number) => {
                                  if (typeof variation === 'string') {
                                    return <p key={idx} className="text-sm text-amber-200 leading-relaxed">{variation}</p>;
                                  }
                                  // If it's an object, display each culture's variation
                                  return Object.entries(variation).map(([culture, desc]: [string, any]) => (
                                    <div key={`${idx}-${culture}`} className="space-y-1">
                                      <div className="text-xs font-semibold text-amber-500 capitalize">{culture}</div>
                                      <p className="text-sm text-amber-200 leading-relaxed">{desc}</p>
                                    </div>
                                  ));
                                })}
                              </div>
                            ) : null}
                          </div>
                        )}
                      </TabsContent>

                      <TabsContent value="psyche" className="pt-4 space-y-4">
                        {active.psychological_functions && Array.isArray(active.psychological_functions) && active.psychological_functions.length > 0 && (
                          <div className="space-y-2">
                            <div className="text-xs uppercase tracking-wide text-amber-400 font-semibold">
                              Psychological Functions
                            </div>
                            <ul className="space-y-2">
                              {active.psychological_functions.map((func, idx) => (
                                <li key={idx} className="text-sm text-amber-200 flex items-start gap-2">
                                  <span className="text-amber-400 mt-1">◆</span>
                                  <span>{func}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {active.shadow_aspects && Array.isArray(active.shadow_aspects) && active.shadow_aspects.length > 0 && (
                          <div className="space-y-2">
                            <div className="text-xs uppercase tracking-wide text-amber-400 font-semibold">
                              Shadow Aspects
                            </div>
                            <ul className="space-y-2">
                              {active.shadow_aspects.map((shadow, idx) => (
                                <li key={idx} className="text-sm text-amber-200 flex items-start gap-2">
                                  <span className="text-orange-400 mt-1">▼</span>
                                  <span>{shadow}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </TabsContent>
                    </Tabs>
                  </div>
                </ScrollArea>
              ) : (
                <div className="text-amber-400/70 text-sm text-center mt-8">
                  Click a symbol tile or graph node to explore its depths, origins, and practices.
                </div>
              )}

              <div className="flex gap-2 mt-4 pt-4 border-t border-gray-700">
                <Button variant="outline" className="flex-1 border-amber-600 text-amber-300">
                  <Download className="w-4 h-4 mr-1" />
                  Export
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// Comprehensive knowledge database for all interactive content
const mythicRootsDescriptions: Record<string, string> = {
  "Christian Traditions": "In Christian symbolism, the wolf often represents the duality of protection and threat. Christ described himself as separating sheep from wolves, yet also spoke of sending disciples 'as sheep among wolves.' Medieval Christianity saw wolves as symbols of the devil or heresy, but also recognized their protective instincts as maternal figures (as in the founding of Rome).",
  "Shamanic Traditions": "Shamanic cultures worldwide revere the wolf as a powerful spirit guide and teacher. Wolves are seen as masters of the hunt, leaders of the pack, and bridges between the physical and spirit worlds. They teach lessons of loyalty, survival, and the importance of family bonds while maintaining individual strength.",
  "Animal Spirituality": "Animal spirituality recognizes wolves as embodying primal wisdom, instinctual intelligence, and the wild aspects of nature that modern humans have largely forgotten. Wolf medicine teaches us to trust our instincts, honor our relationships, and find our place within the larger community while maintaining our authentic self.",
  "Egyptian": "In ancient Egypt, lions were sacred to the sun god Ra and the goddess Sekhmet. Lions represented royal power, divine authority, and the protective force of the pharaoh. The sphinx combines human intelligence with lion strength, symbolizing the integration of wisdom and power.",
  "Mesopotamian": "The earliest civilizations revered lions as symbols of divine kingship and cosmic order. Lions guarded temple gates and royal palaces, representing the fierce protection of sacred spaces. Mesopotamian mythology features lion-headed deities who controlled natural forces.",
  "European Heraldry": "Lions in heraldic tradition represent courage, nobility, royal power, and divine right to rule. The lion rampant (standing on hind legs) symbolizes active courage and readiness to defend. Lions on coats of arms indicated noble lineage and the duty to protect the realm.",
  "Roman": "Eagles were the sacred birds of Jupiter, king of the gods, and served as the symbol of Roman legions. The eagle represented divine authority, victory in battle, and the far-reaching power of the empire. Roman augurs read the flight patterns of eagles to divine the will of the gods.",
  "Andean": "Andean cultures revere the condor (often confused with eagles) as the messenger between the earthly and celestial realms. Eagles represent the upper world in the three-world cosmology, carrying prayers to the divine and bringing back spiritual guidance.",
  "Native American": "The eagle is sacred across most Native American tribes, seen as the carrier of prayers to the Creator and the embodiment of spiritual connection. Eagle feathers are holy objects used in ceremonies, and eagles are considered the highest flying birds, closest to the divine.",
  "Greek Prometheus": "Prometheus brought fire from the gods to humanity, representing the divine spark of consciousness and creativity within mortals. This myth speaks to fire as both gift and burden - the transformative power that elevates humans while also bringing responsibility and potential destruction.",
  "Vedic Agni": "Agni is the Hindu god of fire, representing the sacred flame that connects earth to heaven. As the divine messenger, Agni carries offerings from humans to the gods and brings divine blessings back to earth. Agni represents both the physical fire of the hearth and the spiritual fire of enlightenment.",
  "Celtic Brigid": "Brigid is the Celtic goddess of the sacred flame, smithcraft, poetry, and healing. Her fire represents inspiration, creativity, and the forge of transformation where raw materials become sacred objects. Brigid's flame was tended continuously by priestesses, representing the eternal divine feminine fire."
};

const visualInvariantsDescriptions: Record<string, string> = {
  "Abstract form must clearly represent the core concept": "The symbol should be immediately recognizable as representing its essential meaning, even when simplified to basic geometric forms. Avoid unnecessary decorative elements that might obscure the core symbolic message.",
  "High contrast and legible at small sizes": "Effective symbols maintain their visual impact and readability whether displayed large on a wall or small in text. Use bold lines, clear shapes, and sufficient contrast between elements to ensure visibility across all scales.",
  "Clean lines without decorative noise": "Symbolic power comes from clarity and focus. Decorative flourishes, while beautiful, can distract from the symbol's essential meaning. Clean, purposeful lines communicate more effectively than ornate designs.",
  "Can suggest related concepts without literal depiction": "The most powerful symbols evoke multiple layers of meaning through suggestion rather than literal representation. A wolf symbol might hint at moon, pack, or shadow without directly depicting these related concepts.",
  "howling silhouette": "The iconic image of a wolf with head raised in howl captures the essence of communication across distances, the call to the pack, and the expression of wild longing. This silhouette immediately evokes the wolf's most distinctive behavior.",
  "crescent/moon adjacency": "The visual association between wolf and moon reflects the mythic connection between lunar cycles and wolf behavior. This pairing suggests night hunting, pack coordination, and the mysterious aspects of wolf consciousness.",
  "mane silhouette": "The lion's mane creates a distinctive solar symbol - radiating outward like the sun's rays. This visual element immediately communicates solar energy, royal authority, and masculine creative power.",
  "regal posture": "The lion's natural bearing - chest out, head high, confident stance - embodies leadership, dignity, and noble authority. This posture communicates power held with grace and responsibility.",
  "solar association": "Lions are visually linked with the sun through their golden color, radiant mane, and association with dawn and noon hours. This creates immediate symbolic connection to solar consciousness, illumination, and active masculine energy.",
  "spread wings": "The eagle's outstretched wings create a cross-like symbol representing the connection between heaven and earth, the horizontal spread of awareness, and the embrace of vast spiritual territory.",
  "spiral flight": "Eagles naturally use thermal spirals to gain altitude, creating a visual metaphor for spiritual ascension, the cyclical nature of growth, and the ability to rise above mundane concerns through circular rather than linear movement.",
  "upward flames": "Fire naturally moves upward, creating visual symbols of aspiration, spiritual ascension, and the movement of matter toward spirit. The flickering, dancing quality suggests life force and constant transformation.",
  "triangular form": "Fire often takes triangular shapes, pointing upward toward the divine. This form represents focused energy, spiritual aspiration, and the movement from base matter (wide bottom) to refined spirit (pointed top).",
  "radiant energy": "Fire creates a halo effect of light and heat radiating outward, symbolizing the influence of spiritual energy extending beyond its source and the way consciousness illuminates everything it touches."
};

const psychologicalFunctionsDescriptions: Record<string, string> = {
  "Inner guidance": "The psychological function that helps us navigate life through intuitive wisdom rather than purely rational analysis. This involves developing trust in our instinctual knowing and learning to distinguish between fear-based reactions and genuine intuitive guidance.",
  "Loyalty bonds": "The capacity to form deep, committed relationships based on mutual trust and shared values. This function involves balancing individual needs with group welfare, developing discernment about trustworthiness, and maintaining fidelity through challenges.",
  "Intuitive hunting": "The psychological ability to sense what we need for survival and growth, then pursue it with focused determination. This includes career guidance, relationship choices, and life direction - hunting for what truly nourishes our soul.",
  "Leadership": "The psychological capacity to guide others while taking responsibility for outcomes. True leadership emerges from self-knowledge, clear vision, and the ability to inspire others toward shared goals while respecting individual strengths.",
  "Courage": "The mental function that allows us to act despite fear, uncertainty, or risk. Courage is not the absence of fear but the willingness to proceed with important actions even when afraid, building confidence through successive brave choices.",
  "Solar consciousness": "The psychological state of active, illuminating awareness that brings light to unconscious patterns and shadows. Solar consciousness involves taking creative responsibility for our lives and radiating positive influence outward.",
  "Higher perspective": "The mental ability to step back from immediate circumstances and see broader patterns, longer timeframes, and deeper meanings. This function helps us make decisions based on wisdom rather than reactive emotion.",
  "Clear vision": "The psychological capacity to see through illusion, confusion, and social conditioning to perceive truth. This involves developing discernment, questioning assumptions, and maintaining focus on what truly matters.",
  "Spiritual ascension": "The psychological process of expanding consciousness beyond material concerns toward transcendent awareness. This involves releasing attachment to ego-driven desires and aligning with higher spiritual purposes.",
  "Transformation": "The psychological function that enables us to change fundamental patterns, beliefs, and behaviors. Like fire transforms matter, this process involves releasing old forms to allow new growth and evolution.",
  "Passion": "The psychological energy that drives us toward what we love and value most deeply. Healthy passion provides sustainable motivation, creative inspiration, and the fuel for pursuing meaningful goals.",
  "Purification": "The mental process of releasing toxic thoughts, emotions, and patterns that no longer serve our growth. This involves conscious choice to let go of resentment, fear, and limiting beliefs.",
  "Emotional flow": "The psychological ability to feel emotions fully without being overwhelmed or suppressed by them. This involves allowing feelings to move through us naturally, like water flowing around obstacles.",
  "Adaptation": "The mental function that helps us respond flexibly to changing circumstances without losing our essential nature. Like water taking the shape of its container while remaining water, we learn to be fluid while maintaining our core identity.",
  "Cleansing": "The psychological process of washing away accumulated emotional residue, negative thought patterns, and energetic debris. This creates space for fresh perspectives and renewed vitality.",
  "Protection": "The psychological function that creates healthy boundaries, shields us from harmful influences, and provides safe space for growth. This involves both self-protection and extending protection to those we care about.",
  "Grounding": "The mental ability to stay connected to practical reality, physical body, and present moment while pursuing spiritual or creative goals. This prevents getting lost in fantasy or abstract thinking.",
  "Healing retreat": "The psychological capacity to withdraw from external demands when needed for rest, reflection, and renewal. This involves recognizing when we need solitude and creating restorative practices.",
  "Power integration": "The psychological process of accepting and expressing our personal power in healthy, constructive ways. This involves overcoming both powerlessness and power abuse to find authentic strength.",
  "Wisdom keeper": "The mental function that accumulates, preserves, and shares important knowledge and insights. This involves being a repository of wisdom while knowing when and how to transmit it to others."
};

const shadowAspectsDescriptions: Record<string, string> = {
  "Lone wolf isolation": "The shadow side of independence that leads to unnecessary isolation, rejection of help, and inability to form healthy interdependent relationships. This manifests as stubborn self-reliance that actually weakens rather than strengthens.",
  "Pack aggression": "The shadow expression of loyalty that becomes tribal warfare, in-group/out-group thinking, and aggressive defense of 'our people' at the expense of justice or compassion for others outside the group.",
  "Tyrannical rule": "The shadow side of leadership that becomes domination, control, and abuse of power. This manifests as ruling through fear rather than inspiration, demanding submission rather than earning respect.",
  "Pride before fall": "The shadow aspect of solar confidence that becomes arrogance, hubris, and refusal to acknowledge limitations or mistakes. This often leads to dramatic failures and the humiliation of being forced to confront reality.",
  "Aloofness": "The shadow side of higher perspective that becomes emotional distance, intellectual superiority, and inability to connect with others' struggles. This manifests as looking down on others rather than offering guidance.",
  "Predatory nature": "The shadow expression of natural hunting instincts that becomes exploitation, taking advantage of the vulnerable, and seeing others as prey rather than fellow beings deserving respect.",
  "Destructive rage": "The shadow side of transformative fire that becomes uncontrolled anger, violence, and the urge to destroy rather than transform. This burning consumes everything, including what should be preserved.",
  "Consuming desire": "The shadow aspect of passion that becomes addiction, obsession, and the inability to find satisfaction. This fire burns endlessly without providing warmth or light, only destruction.",
  "Overwhelming floods": "The shadow side of emotional flow that becomes being swept away by feelings, losing boundaries, and drowning in emotional chaos rather than flowing with emotional currents skillfully.",
  "Stagnation": "The shadow expression of adaptation that becomes refusal to change, becoming stuck in comfortable patterns, and allowing life energy to become stale and lifeless like a stagnant pond.",
  "Overprotection": "The shadow side of protective instincts that becomes smothering, controlling others 'for their own good,' and preventing necessary growth through challenge and risk.",
  "Aggressive territory": "The shadow aspect of grounding that becomes rigid territorialism, inability to share space or resources, and aggressive defense of boundaries even when expansion would be beneficial.",
  "Destructive power": "The shadow side of strength that becomes domination, using power to harm rather than heal, and overwhelming others with force rather than inspiring them with wisdom.",
  "Hoarding": "The shadow expression of wisdom-keeping that becomes selfish accumulation of knowledge, resources, or treasures without sharing them for the benefit of the community or future generations."
};

const transcendentAspectsDescriptions: Record<string, string> = {
  "Pathfinder wisdom": "The transcendent ability to find and create new paths through unexplored territory, both literally and metaphorically. This involves pioneering spirit combined with deep wisdom about navigation, survival, and leadership.",
  "Lunar connection": "Transcendent attunement to lunar rhythms, cycles of intuition, and the receptive wisdom of the feminine divine. This connection provides access to deep knowing, emotional intelligence, and cyclical rather than linear consciousness.",
  "Divine authority": "Transcendent expression of leadership that comes not from personal ego but from alignment with divine will and cosmic order. This authority serves the highest good rather than personal power.",
  "Solar wisdom": "Transcendent consciousness that illuminates truth, brings clarity to confusion, and radiates light that helps others see their own path. This wisdom burns away illusion and reveals essential reality.",
  "Noble heart": "The transcendent expression of courage that acts from love, compassion, and service rather than from ego or fear. This nobility elevates all interactions and inspires others to their highest potential.",
  "Divine messenger": "Transcendent function of carrying communication between earthly and heavenly realms, serving as a bridge for divine guidance to reach human consciousness and human prayers to reach divine awareness.",
  "Sacred flame": "The transcendent aspect of fire that represents the eternal divine spark within all beings, the flame of consciousness that never dies, and the sacred fire that connects individual soul with universal spirit.",
  "Divine spark": "The transcendent recognition that each being contains a fragment of divine consciousness, a sacred flame that is both individual and universal, temporary and eternal, personal and cosmic.",
  "Source of life": "Transcendent understanding of the divine feminine as the creative source from which all life emerges, the cosmic womb that births all forms while remaining essentially unchanged.",
  "Cosmic flow": "Transcendent awareness of the universal current of existence that moves through all beings and phenomena, the Tao or divine flow that guides evolution, change, and the unfolding of cosmic purpose.",
  "Earth wisdom": "Transcendent knowledge that comes from deep connection to the living planet, understanding ecological relationships, seasonal rhythms, and the sacred geometry underlying natural systems.",
  "Healing power": "Transcendent ability to facilitate restoration of wholeness, harmony, and natural balance through alignment with divine healing energy and understanding of the body's innate wisdom.",
  "Ancient wisdom": "Transcendent access to knowledge and understanding that has been accumulated over vast periods of time, including genetic memory, ancestral wisdom, and eternal spiritual truths.",
  "Elemental mastery": "Transcendent ability to work consciously with the fundamental forces of nature - earth, water, fire, and air - understanding their spiritual qualities and psychological correspondences."
};

// Practice descriptions database
const practiceDescriptions: Record<string, string> = {
  "Moon meditation": "Sit quietly during the lunar phases, especially the full moon. Focus on the moon's energy and allow its reflective quality to illuminate your inner landscape. Practice for 15-20 minutes, visualizing moonlight filling your body with calm, intuitive wisdom.",
  "Trust building": "Begin with small acts of vulnerability in safe relationships. Practice active listening without judgment. Share personal stories gradually. Notice when fear arises and breathe through it. Build confidence in your ability to discern trustworthy connections.",
  "Shadow work": "Journal about traits you dislike in others - they often reflect disowned parts of yourself. Practice self-compassion when confronting difficult emotions. Work with a therapist or guide when exploring deeper shadows. Integration, not elimination, is the goal.",
  "Solar meditation": "Face the sunrise or sunset and breathe deeply. Visualize golden light entering through your heart center. Feel your inner fire and life force. Practice for 10-15 minutes daily to connect with your personal power and vitality.",
  "Leadership training": "Start by leading small projects or groups. Practice clear communication and decisive action. Study great leaders throughout history. Develop your authentic leadership style rather than copying others. Take responsibility for outcomes.",
  "Courage building": "Take one small brave action daily - speak up in meetings, try something new, face a fear. Build courage gradually like physical strength. Celebrate small victories. Remember that courage isn't the absence of fear, but action despite it.",
  "Meditation on heights": "Visualize yourself soaring above your current situation. Practice climbing actual hills or mountains when possible. Use breathing techniques to overcome fear of heights (literal or metaphorical). Gain perspective on your life's challenges.",
  "Vision quests": "Spend time alone in nature for extended periods (start with a few hours, build to days). Fast or eat simply. Ask for guidance from your higher self. Listen deeply to nature's wisdom. Return with clarity about your life direction.",
  "Clarity rituals": "Create sacred space with candles or incense. Ask specific questions before meditation. Use divination tools like tarot or runes if they resonate. Journal insights immediately after practice. Trust the first intuitions that arise.",
  "Candle meditation": "Light a candle and gaze at the flame for 5-10 minutes. Notice how the flame dances and changes. When thoughts arise, return attention to the flame. Feel the fire element within yourself. End by expressing gratitude for transformation.",
  "Fire ceremonies": "Safely build a small fire outdoors. Write what you want to release on paper and burn it. Dance around the fire if moved to do so. Make offerings of herbs or flowers. Honor fire as the great transformer of old patterns.",
  "Passion work": "Identify what truly excites you in life. Take one action daily toward your passion, however small. Notice what dampens your enthusiasm and minimize those influences. Surround yourself with others who support your authentic expression.",
  "Water rituals": "Take ritual baths with sea salt or herbs. Visit natural water sources regularly. Practice flowing movement like tai chi or dance. Let tears come when needed - they are sacred water. Bless water before drinking to honor its life-giving power.",
  "Flow meditation": "Sit by moving water or visualize a flowing river. Breathe with the rhythm of the water. Let thoughts and emotions flow like water without grasping or pushing away. Practice non-resistance to life's natural changes.",
  "Emotional release": "Create safe space for feeling difficult emotions fully. Use breath, movement, or sound to help emotions move through you. Practice the mantra 'this too shall pass.' Seek support when needed. Honor all emotions as messengers.",
  "Grounding exercises": "Walk barefoot on earth when possible. Practice tree meditation by sitting with your back against a tree. Use breathing techniques to feel roots growing from your body into the earth. Eat root vegetables mindfully.",
  "Protective visualization": "Imagine a shield of light around yourself and loved ones. Practice setting energetic boundaries with difficult people. Visualize yourself as strong and capable of handling challenges. Use this before entering stressful situations.",
  "Seasonal retreat": "Align your rest patterns with natural seasons. Take more downtime in winter like hibernating animals. Use autumn for reflection and release. Honor the need for rest and renewal as sacred, not lazy.",
  "Power meditation": "Sit with spine straight and breathe deeply into your core. Visualize a golden sun in your solar plexus growing brighter with each breath. Feel your personal power without arrogance. Practice healthy assertiveness in daily life.",
  "Wisdom seeking": "Study ancient texts and teachings from various traditions. Seek out elders and mentors who embody wisdom. Ask deep questions and sit with not knowing. Practice discernment between knowledge and wisdom.",
  "Treasure sharing": "Share your gifts, talents, and resources generously. Practice abundance mindset rather than scarcity. Create win-win situations in relationships and business. Remember that what you give returns multiplied."
};

function Section({ title, items, interactive = false, sectionType = 'general' }: { 
  title: string; 
  items?: string[]; 
  interactive?: boolean;
  sectionType?: 'mythic' | 'visual' | 'psychological' | 'shadow' | 'transcendent' | 'practice' | 'general';
}) {
  const [selectedItem, setSelectedItem] = React.useState<string | null>(null);
  
  if (!items || items.length === 0) return null;
  
  // Get the appropriate description database based on section type
  const getDescription = (item: string): string => {
    switch (sectionType) {
      case 'mythic':
        return mythicRootsDescriptions[item] || "Mythic description coming soon...";
      case 'visual':
        return visualInvariantsDescriptions[item] || "Visual description coming soon...";
      case 'psychological':
        return psychologicalFunctionsDescriptions[item] || "Psychological description coming soon...";
      case 'shadow':
        return shadowAspectsDescriptions[item] || "Shadow description coming soon...";
      case 'transcendent':
        return transcendentAspectsDescriptions[item] || "Transcendent description coming soon...";
      case 'practice':
        return practiceDescriptions[item] || "Practice description coming soon...";
      default:
        return "Description coming soon...";
    }
  };
  
  return (
    <div className="space-y-2">
      <div className="text-xs uppercase tracking-wide text-amber-400 font-semibold">
        {title}
      </div>
      <ul className="space-y-1">
        {items.map((item, idx) => (
          <li key={idx} className="text-sm text-amber-200">
            {interactive ? (
              <button
                className="flex items-start gap-2 w-full text-left hover:text-amber-100 transition-colors group"
                onClick={() => setSelectedItem(selectedItem === item ? null : item)}
              >
                <span className="text-amber-400 mt-1 group-hover:text-amber-300">
                  {selectedItem === item ? "▼" : "▶"}
                </span>
                <span className="group-hover:underline">{item}</span>
              </button>
            ) : (
              <div className="flex items-start gap-2">
                <span className="text-amber-400 mt-1">•</span>
                <span>{item}</span>
              </div>
            )}
            {interactive && selectedItem === item && (
              <div className="ml-6 mt-2 p-3 bg-gray-800 rounded-lg border border-amber-600/30">
                <p className="text-sm text-amber-100 leading-relaxed">
                  {getDescription(item)}
                </p>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
