"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";

const ForceGraph2D = dynamic(
  () => import("react-force-graph-2d").then((m) => m.default),
  { ssr: false }
);

type SymbolEntry = {
  name: string;
  category?: string;
  emotion_hex?: string;
  related_symbols?: string[];
  bioregional_tags?: string[];
  subcategory?: string;
  symbolic_layer?: string;
  symbolic_ecosystem_role?: string;
  archetypal_role?: string;
  emotion_category?: string;
  mythic_roots?: Array<{ tradition?: string } | string>;
  poetic_description?: string;
  psychological_depth?: string;
  meaning?: string;
  psychological_functions?: string[];
  shadow_aspects?: string[];
  transcendent_aspects?: string[];
};

type GraphNode = Omit<SymbolEntry, "id"> & { id: string };
type Layer =
  | "explicit_related"
  | "related_affinity"
  | "shared_tradition"
  | "shared_bioregion"
  | "same_category"
  | "same_role"
  | "textual_mention";

type Link = {
  source: string;
  target: string;
  strengths: Partial<Record<Layer, number>>;
  total?: number;
  primary?: Layer | null;
};

const LAYER_META: Record<Layer, { w: number; color: string; label: string }> = {
  explicit_related: { w: 1, color: "#f59e0b", label: "Direct related symbols" },
  related_affinity: { w: 0.5, color: "#fbbf24", label: "Shared related neighbors" },
  shared_tradition: { w: 0.42, color: "#c084fc", label: "Shared mythic tradition" },
  shared_bioregion: { w: 0.36, color: "#34d399", label: "Shared bioregions" },
  same_category: { w: 0.18, color: "#60a5fa", label: "Same category" },
  same_role: { w: 0.28, color: "#fb7185", label: "Same archetypal/ecosystem role" },
  textual_mention: { w: 0.25, color: "#2dd4bf", label: "Text mentions" },
};

const LAYERS = Object.keys(LAYER_META) as Layer[];

function n(s?: string) {
  return (s || "").trim().toLowerCase();
}

function jaccard(a: Set<string>, b: Set<string>) {
  if (!a.size && !b.size) return 0;
  let i = 0;
  a.forEach((x) => {
    if (b.has(x)) i++;
  });
  return i / (a.size + b.size - i || 1);
}

function mention(text: string, name: string) {
  if (!name) return false;
  const esc = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${esc}\\b`, "i").test(text);
}

function nodeColor(node: GraphNode) {
  if (node.emotion_hex && /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(node.emotion_hex)) {
    return node.emotion_hex;
  }
  const c = n(node.category);
  if (c.includes("animal")) return "#fbbf24";
  if (c.includes("element")) return "#38bdf8";
  if (c.includes("myth")) return "#c084fc";
  if (c.includes("deit")) return "#f472b6";
  if (c.includes("abstract")) return "#94a3b8";
  return "#a78bfa";
}

function buildGraph(entries: SymbolEntry[]) {
  const nodes: GraphNode[] = entries.map((e) => ({ ...e, id: n(e.name).replace(/\s+/g, "-") }));
  const byName = new Map(nodes.map((x) => [n(x.name), x]));
  const links = new Map<string, Partial<Record<Layer, number>>>();

  const bump = (a: string, b: string, layer: Layer, amount: number) => {
    if (!amount || a === b) return;
    const key = a < b ? `${a}||${b}` : `${b}||${a}`;
    const row = links.get(key) || {};
    row[layer] = Math.max(row[layer] || 0, amount);
    links.set(key, row);
  };

  const texts = new Map(
    nodes.map((x) => [
      x.id,
      [
        x.poetic_description || "",
        x.psychological_depth || "",
        x.meaning || "",
        ...(x.psychological_functions || []),
        ...(x.shadow_aspects || []),
        ...(x.transcendent_aspects || []),
      ]
        .join("\n")
        .toLowerCase(),
    ])
  );

  for (const x of nodes) {
    for (const r of x.related_symbols || []) {
      const y = byName.get(n(r));
      if (y) bump(x.id, y.id, "explicit_related", LAYER_META.explicit_related.w);
    }
  }

  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i];
      const b = nodes[j];

      const aRel = new Set((a.related_symbols || []).map(n).filter(Boolean));
      const bRel = new Set((b.related_symbols || []).map(n).filter(Boolean));
      const relJ = jaccard(aRel, bRel);
      if (relJ >= 0.12) bump(a.id, b.id, "related_affinity", relJ * LAYER_META.related_affinity.w);

      if (n(a.category) && n(a.category) === n(b.category)) {
        bump(a.id, b.id, "same_category", LAYER_META.same_category.w);
      }
      if (
        (a.archetypal_role && n(a.archetypal_role) === n(b.archetypal_role)) ||
        (a.symbolic_ecosystem_role &&
          n(a.symbolic_ecosystem_role) === n(b.symbolic_ecosystem_role))
      ) {
        bump(a.id, b.id, "same_role", LAYER_META.same_role.w);
      }

      const aTrad = new Set(
        (a.mythic_roots || [])
          .map((m) => n(typeof m === "string" ? m : m.tradition))
          .filter(Boolean)
      );
      const bTrad = new Set(
        (b.mythic_roots || [])
          .map((m) => n(typeof m === "string" ? m : m.tradition))
          .filter(Boolean)
      );
      const tJ = jaccard(aTrad, bTrad);
      if (tJ > 0) bump(a.id, b.id, "shared_tradition", tJ * LAYER_META.shared_tradition.w);

      const aBio = new Set((a.bioregional_tags || []).map(n).filter(Boolean));
      const bBio = new Set((b.bioregional_tags || []).map(n).filter(Boolean));
      const bJ = jaccard(aBio, bBio);
      if (bJ > 0) bump(a.id, b.id, "shared_bioregion", bJ * LAYER_META.shared_bioregion.w);

      const ta = texts.get(a.id) || "";
      const tb = texts.get(b.id) || "";
      if (mention(ta, b.name) || mention(tb, a.name)) {
        bump(a.id, b.id, "textual_mention", LAYER_META.textual_mention.w);
      }
    }
  }

  const raw: Link[] = Array.from(links.entries()).map(([k, strengths]) => {
    const [source, target] = k.split("||");
    return { source, target, strengths };
  });
  return { nodes, raw };
}

export default function GlyphRelationWidget() {
  const fgRef = useRef<any>(null);
  const [entries, setEntries] = useState<SymbolEntry[]>([]);
  const [query, setQuery] = useState("");
  const [minStrength, setMinStrength] = useState(0.08);
  const [on, setOn] = useState<Record<Layer, boolean>>(
    Object.fromEntries(LAYERS.map((k) => [k, true])) as Record<Layer, boolean>
  );

  useEffect(() => {
    fetch("/codex/codex_enhanced.json")
      .then((r) => r.json())
      .then((data) => setEntries(Array.isArray(data) ? data : []))
      .catch(() => setEntries([]));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) =>
      [e.name, e.category, e.archetypal_role, e.symbolic_ecosystem_role]
        .filter(Boolean)
        .some((x) => (x as string).toLowerCase().includes(q))
    );
  }, [entries, query]);

  const { nodes, links } = useMemo(() => {
    const { nodes, raw } = buildGraph(filtered);
    const links = raw
      .map((l) => {
        let total = 0;
        let primary: Layer | null = null;
        let best = 0;
        for (const k of LAYERS) {
          if (!on[k]) continue;
          const v = l.strengths[k] || 0;
          total += v;
          if (v > best) {
            best = v;
            primary = k;
          }
        }
        return { ...l, total, primary };
      })
      .filter((l) => (l.total || 0) >= minStrength);
    return { nodes, links };
  }, [filtered, on, minStrength]);

  useEffect(() => {
    const t = setTimeout(() => fgRef.current?.zoomToFit?.(400, 30), 600);
    return () => clearTimeout(t);
  }, [nodes.length, links.length]);

  return (
    <div className="w-full h-full min-h-[560px] bg-neutral-950 text-neutral-100 rounded-xl border border-neutral-800 p-3">
      <div className="flex flex-wrap gap-3 items-center mb-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter symbols..."
          className="bg-black/50 border border-neutral-700 rounded px-3 py-1.5 text-sm w-60"
        />
        <label className="text-xs text-neutral-300">
          Min strength {minStrength.toFixed(2)}
          <input
            type="range"
            min={0.02}
            max={0.5}
            step={0.02}
            value={minStrength}
            onChange={(e) => setMinStrength(Number(e.target.value))}
            className="ml-2 align-middle"
          />
        </label>
        <div className="text-xs text-neutral-400">{nodes.length} nodes / {links.length} links</div>
      </div>

      <div className="flex flex-wrap gap-x-3 gap-y-1 mb-3 text-xs">
        {LAYERS.map((k) => (
          <label key={k} className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={on[k]}
              onChange={(e) => setOn((prev) => ({ ...prev, [k]: e.target.checked }))}
            />
            <span className="inline-block w-2 h-2 rounded-full" style={{ background: LAYER_META[k].color }} />
            <span className="text-neutral-300">{LAYER_META[k].label}</span>
          </label>
        ))}
      </div>

      <div className="h-[480px] bg-black rounded border border-neutral-800 overflow-hidden">
        <ForceGraph2D
          ref={fgRef}
          graphData={{ nodes: nodes as object[], links: links as object[] }}
          nodeId="id"
          nodeLabel={(n: object) => (n as GraphNode).name}
          nodeVal={2.2}
          nodeColor={(n: object) => nodeColor(n as GraphNode)}
          linkWidth={(l: object) => Math.max(0.4, Math.min(4.5, ((l as Link).total || 0) * 3))}
          linkColor={(l: object) => {
            const p = (l as Link).primary;
            return p ? LAYER_META[p].color : "#71717a";
          }}
          cooldownTicks={120}
          d3VelocityDecay={0.23}
        />
      </div>
    </div>
  );
}
