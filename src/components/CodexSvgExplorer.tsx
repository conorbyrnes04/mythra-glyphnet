"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Filter, Grid, List, Download, Eye, Layers, Sparkles } from "lucide-react";

/**
 * Codex SVG Explorer
 * -------------------------------------------------------------
 * Comprehensive display of all glyph SVGs with codex information
 * - Search and filter by category, role, etc.
 * - Grid/List view modes
 * - SVG display in three formats (centerline, fill, stroke)
 * - Detailed codex information for each symbol
 */

// --- Types
export type CodexEntry = {
  id: number;
  name: string;
  category: string;
  subcategory?: string;
  symbolic_layer?: string;
  archetypal_role?: string;
  emotion_category?: string;
  emotion_hex?: string;
  related_symbols?: string[];
  mythic_roots?: string[];
  visual_invariants?: string[];
  psychological_functions?: string[];
  shadow_aspects?: string[];
  transcendent_aspects?: string[];
  integration_practices?: string[];
  poetic_description?: string;
  meaning?: string;
  usage?: string[];
  contemporary_relevance?: string;
  comprehensive_interpretation?: string;
  sources?: string[];
  critically_enhanced?: boolean;
};

export type SvgFormats = {
  centerline?: string;
  fill?: string;
  stroke?: string;
};

export type SymbolWithSvgs = CodexEntry & {
  svg_paths: SvgFormats;
  category_slug: string;
};

// --- Sample data for immediate testing (replace with API call)
const sampleCodexData: CodexEntry[] = [
  {
    id: 1,
    name: "Wolf",
    category: "animals",
    archetypal_role: "Shadow Guide",
    emotion_category: "Proud",
    emotion_hex: "#B5E549",
    related_symbols: ["Moon", "Pack", "Shadow", "Bear"],
    mythic_roots: ["Christian Traditions", "Shamanic Traditions", "Animal Spirituality"],
    visual_invariants: [
      "Abstract form must clearly represent the core concept",
      "High contrast and legible at small sizes",
      "Clean lines without decorative noise"
    ],
    psychological_functions: [
      "Supports sum, the power of the.",
      "Supports proper governorship-a balance between authority."
    ],
    shadow_aspects: ["Can manifest as abject fear of."],
    transcendent_aspects: [
      "Spiritual guidance",
      "Higher wisdom",
      "Divine connection",
      "Transcendent power"
    ],
    poetic_description: "Wolf represents the fierce protector and loyal companion, embodying the instinctual power of perseverance, adaptability, and community bonding.",
    meaning: "the animals are usually shown supporting a shield or surmounting the crest of a helmet.",
    usage: [
      "Meditation on wolf themes and energy",
      "Dream interpretation when wolf appears",
      "Creating wolf-aligned talismans or art"
    ],
    integration_practices: [
      "Sit for 3–5 minutes and track Abstract form must clearly represent the core concept while breathing steadily—let wolf as Shadow Guide set your tempo.",
      "Journal one page on where wolf shows up this week—notice the pattern and choose one small corrective action."
    ],
    contemporary_relevance: "In modern spirituality, Wolf represents the need to connect with animal archetypal forces.",
    comprehensive_interpretation: "The Wolf symbol embodies the fierce protector and loyal companion, representing the untamed power of the wild and the importance of community and family bonds.",
    sources: ["RAG-enhanced symbolic knowledge base"],
    critically_enhanced: true
  },
  {
    id: 2,
    name: "Eagle",
    category: "animals",
    archetypal_role: "Seer",
    emotion_category: "Majestic",
    emotion_hex: "#F5A623",
    related_symbols: ["Sun", "Sky", "Clarity"],
    mythic_roots: ["Roman", "Andean", "Native American"],
    visual_invariants: [
      "Spread wings",
      "Spiral flight",
      "High contrast silhouette"
    ],
    psychological_functions: [
      "Vision and clarity",
      "Higher perspective",
      "Spiritual insight"
    ],
    shadow_aspects: ["Pride and arrogance"],
    transcendent_aspects: [
      "Divine vision",
      "Spiritual elevation",
      "Cosmic perspective"
    ],
    poetic_description: "Eagle soars above the mundane, offering a divine perspective that transcends earthly limitations.",
    meaning: "Symbol of divine vision and spiritual elevation across cultures.",
    usage: [
      "Meditation on higher perspective",
      "Spiritual vision work",
      "Connection to divine guidance"
    ],
    integration_practices: [
      "Practice seeing situations from multiple perspectives",
      "Meditate on the eagle's flight pattern"
    ],
    contemporary_relevance: "Eagle represents the need for higher perspective in modern life.",
    comprehensive_interpretation: "The Eagle symbolizes divine vision, spiritual elevation, and the ability to see beyond surface appearances.",
    sources: ["RAG-enhanced symbolic knowledge base"],
    critically_enhanced: true
  },
  {
    id: 3,
    name: "Fire",
    category: "elements",
    archetypal_role: "Transformer",
    emotion_category: "Passionate",
    emotion_hex: "#E74C3C",
    related_symbols: ["Sun", "Lightning", "Phoenix"],
    mythic_roots: ["Greek", "Hindu", "Celtic"],
    visual_invariants: [
      "Flickering movement",
      "Radiating energy",
      "Dynamic forms"
    ],
    psychological_functions: [
      "Transformation",
      "Purification",
      "Passion and drive"
    ],
    shadow_aspects: ["Destruction", "Rage"],
    transcendent_aspects: [
      "Divine light",
      "Spiritual purification",
      "Cosmic energy"
    ],
    poetic_description: "Fire dances with primal energy, consuming the old to make way for the new, transforming everything it touches.",
    meaning: "Element of transformation, purification, and divine energy.",
    usage: [
      "Fire meditation",
      "Transformation rituals",
      "Energy clearing"
    ],
    integration_practices: [
      "Light a candle and meditate on transformation",
      "Practice fire breathing exercises"
    ],
    contemporary_relevance: "Fire represents the need for transformation in modern life.",
    comprehensive_interpretation: "Fire embodies the transformative power of the universe, representing both destruction and creation.",
    sources: ["RAG-enhanced symbolic knowledge base"],
    critically_enhanced: true
  }
];

// --- Data loading
async function loadCodexData(): Promise<CodexEntry[]> {
  try {
    const response = await fetch('/api/codex_enhanced');
    if (!response.ok) throw new Error('Failed to load codex');
    return await response.json();
  } catch (error) {
    console.error('Error loading codex:', error);
    // Fallback to sample data for immediate testing
    console.log('Using sample data for testing');
    return sampleCodexData;
  }
}

// --- SVG path mapping
function getSvgPaths(symbolName: string, category: string): SvgFormats {
  const slug = symbolName.toLowerCase().replace(/\s+/g, '-');
  const categorySlug = category.toLowerCase().replace(/\s+/g, '_');
  
  return {
    centerline: `/assets/glyphs/${categorySlug}/svg/centerline/${slug}.celtic.centerline.svg`,
    fill: `/assets/glyphs/${categorySlug}/svg/fill/${slug}.celtic.fill.svg`,
    stroke: `/assets/glyphs/${categorySlug}/svg/stroke/${slug}.celtic.stroke.svg`
  };
}

// --- Main Component
export default function CodexSvgExplorer() {
  const [codexData, setCodexData] = useState<CodexEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedSymbol, setSelectedSymbol] = useState<SymbolWithSvgs | null>(null);
  const [selectedSvgFormat, setSelectedSvgFormat] = useState<keyof SvgFormats>('stroke');

  // Load codex data
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const data = await loadCodexData();
        setCodexData(data);
      } catch (error) {
        console.error('Failed to load codex data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, []);

  // Process and filter data
  const processedData = useMemo(() => {
    return codexData
      .map(entry => ({
        ...entry,
        svg_paths: getSvgPaths(entry.name, entry.category),
        category_slug: entry.category.toLowerCase().replace(/\s+/g, '_')
      }))
      .filter(entry => {
        const query = searchQuery.toLowerCase();
        const matchesSearch = !query || 
          entry.name.toLowerCase().includes(query) ||
          entry.archetypal_role?.toLowerCase().includes(query) ||
          entry.category.toLowerCase().includes(query) ||
          entry.mythic_roots?.some(root => root.toLowerCase().includes(query)) ||
          entry.related_symbols?.some(symbol => symbol.toLowerCase().includes(query));
        
        const matchesCategory = !selectedCategory || entry.category === selectedCategory;
        
        return matchesSearch && matchesCategory;
      });
  }, [codexData, searchQuery, selectedCategory]);

  // Get unique categories
  const categories = useMemo(() => {
    return Array.from(new Set(codexData.map(entry => entry.category))).sort();
  }, [codexData]);

  // Handle symbol selection
  const handleSymbolClick = (symbol: SymbolWithSvgs) => {
    setSelectedSymbol(symbol);
  };

  // Download SVG
  const handleDownloadSvg = (svgPath: string, symbolName: string, format: string) => {
    const link = document.createElement('a');
    link.href = svgPath;
    link.download = `${symbolName.toLowerCase()}_${format}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-lg">Loading Codex Data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 via-white to-zinc-100">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Codex SVG Explorer</h1>
              <p className="text-gray-600 mt-1">
                Explore {codexData.length} symbols with their SVG representations and codex information
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="secondary" className="text-sm">
                {processedData.length} symbols
              </Badge>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export All
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Sidebar - Filters */}
          <div className="lg:col-span-1 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="w-5 h-5" />
                  Search & Filter
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Input
                    placeholder="Search symbols..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Category
                  </label>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {categories.map((category) => (
                      <div key={category} className="flex items-center">
                        <input
                          type="checkbox"
                          id={category}
                          checked={selectedCategory === category}
                          onChange={(e) => setSelectedCategory(e.target.checked ? category : null)}
                          className="rounded border-gray-300"
                        />
                        <label htmlFor={category} className="ml-2 text-sm text-gray-700">
                          {category}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory(null);
                  }}
                  className="w-full"
                >
                  Clear Filters
                </Button>
              </CardContent>
            </Card>

            {/* View Mode Toggle */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">View Mode</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                    className="flex-1"
                  >
                    <Grid className="w-4 h-4 mr-1" />
                    Grid
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                    className="flex-1"
                  >
                    <List className="w-4 h-4 mr-1" />
                    List
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {viewMode === 'grid' ? (
              <GridView
                symbols={processedData}
                onSymbolClick={handleSymbolClick}
                selectedSvgFormat={selectedSvgFormat}
                onSvgFormatChange={setSelectedSvgFormat}
                onDownloadSvg={handleDownloadSvg}
              />
            ) : (
              <ListView
                symbols={processedData}
                onSymbolClick={handleSymbolClick}
                selectedSvgFormat={selectedSvgFormat}
                onSvgFormatChange={setSelectedSvgFormat}
                onDownloadSvg={handleDownloadSvg}
              />
            )}
          </div>
        </div>

        {/* Symbol Detail Modal */}
        {selectedSymbol && (
          <SymbolDetailModal
            symbol={selectedSymbol}
            onClose={() => setSelectedSymbol(null)}
            selectedSvgFormat={selectedSvgFormat}
            onSvgFormatChange={setSelectedSvgFormat}
            onDownloadSvg={handleDownloadSvg}
          />
        )}
      </div>
    </div>
  );
}

// --- Grid View Component
function GridView({ 
  symbols, 
  onSymbolClick, 
  selectedSvgFormat, 
  onSvgFormatChange, 
  onDownloadSvg 
}: {
  symbols: SymbolWithSvgs[];
  onSymbolClick: (symbol: SymbolWithSvgs) => void;
  selectedSvgFormat: keyof SvgFormats;
  onSvgFormatChange: (format: keyof SvgFormats) => void;
  onDownloadSvg: (path: string, name: string, format: string) => void;
}) {
  return (
    <div>
      {/* SVG Format Selector */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-2">
          <Layers className="w-4 h-4 text-gray-600" />
          <span className="text-sm font-medium text-gray-700">SVG Format:</span>
        </div>
        <div className="flex gap-2">
          {(['centerline', 'fill', 'stroke'] as const).map((format) => (
            <Button
              key={format}
              variant={selectedSvgFormat === format ? 'default' : 'outline'}
              size="sm"
              onClick={() => onSvgFormatChange(format)}
            >
              {format.charAt(0).toUpperCase() + format.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {symbols.map((symbol) => (
          <Card 
            key={symbol.id} 
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => onSymbolClick(symbol)}
          >
            <CardContent className="p-4">
              {/* SVG Display */}
              <div className="aspect-square bg-gray-50 rounded-lg border mb-3 flex items-center justify-center">
                {symbol.svg_paths[selectedSvgFormat] ? (
                  <img
                    src={symbol.svg_paths[selectedSvgFormat]}
                    alt={`${symbol.name} ${selectedSvgFormat}`}
                    className="w-full h-full object-contain p-2"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const fallback = target.parentElement?.querySelector('.svg-fallback') as HTMLElement;
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div className="svg-fallback hidden items-center justify-center text-gray-400 text-sm">
                  SVG not found
                </div>
              </div>

              {/* Symbol Info */}
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <h3 className="font-semibold text-gray-900">{symbol.name}</h3>
                  <Badge variant="outline" className="text-xs">
                    {symbol.category}
                  </Badge>
                </div>
                
                {symbol.archetypal_role && (
                  <p className="text-sm text-gray-600">{symbol.archetypal_role}</p>
                )}
                
                {symbol.emotion_hex && (
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full border border-gray-300"
                      style={{ backgroundColor: symbol.emotion_hex }}
                    />
                    <span className="text-xs text-gray-500">{symbol.emotion_category}</span>
                  </div>
                )}

                {/* Quick Actions */}
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (symbol.svg_paths[selectedSvgFormat]) {
                        onDownloadSvg(
                          symbol.svg_paths[selectedSvgFormat]!,
                          symbol.name,
                          selectedSvgFormat
                        );
                      }
                    }}
                  >
                    <Download className="w-3 h-3 mr-1" />
                    Download
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSymbolClick(symbol);
                    }}
                  >
                    <Eye className="w-3 h-3 mr-1" />
                    Details
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// --- List View Component
function ListView({ 
  symbols, 
  onSymbolClick, 
  selectedSvgFormat, 
  onSvgFormatChange, 
  onDownloadSvg 
}: {
  symbols: SymbolWithSvgs[];
  onSymbolClick: (symbol: SymbolWithSvgs) => void;
  selectedSvgFormat: keyof SvgFormats;
  onSvgFormatChange: (format: keyof SvgFormats) => void;
  onDownloadSvg: (path: string, name: string, format: string) => void;
}) {
  return (
    <div>
      {/* SVG Format Selector */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-2">
          <Layers className="w-4 h-4 text-gray-600" />
          <span className="text-sm font-medium text-gray-700">SVG Format:</span>
        </div>
        <div className="flex gap-2">
          {(['centerline', 'fill', 'stroke'] as const).map((format) => (
            <Button
              key={format}
              variant={selectedSvgFormat === format ? 'default' : 'outline'}
              size="sm"
              onClick={() => onSvgFormatChange(format)}
            >
              {format.charAt(0).toUpperCase() + format.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        {symbols.map((symbol) => (
          <Card 
            key={symbol.id} 
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => onSymbolClick(symbol)}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                {/* SVG Display */}
                <div className="w-20 h-20 bg-gray-50 rounded-lg border flex-shrink-0 flex items-center justify-center">
                  {symbol.svg_paths[selectedSvgFormat] ? (
                    <img
                      src={symbol.svg_paths[selectedSvgFormat]}
                      alt={`${symbol.name} ${selectedSvgFormat}`}
                      className="w-full h-full object-contain p-2"
                    />
                  ) : (
                    <div className="text-gray-400 text-xs text-center">No SVG</div>
                  )}
                </div>

                {/* Symbol Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900">{symbol.name}</h3>
                      {symbol.archetypal_role && (
                        <p className="text-sm text-gray-600">{symbol.archetypal_role}</p>
                      )}
                    </div>
                    <Badge variant="outline" className="text-xs flex-shrink-0">
                      {symbol.category}
                    </Badge>
                  </div>
                  
                  {symbol.poetic_description && (
                    <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                      {symbol.poetic_description}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2 flex-shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (symbol.svg_paths[selectedSvgFormat]) {
                        onDownloadSvg(
                          symbol.svg_paths[selectedSvgFormat]!,
                          symbol.name,
                          selectedSvgFormat
                        );
                      }
                    }}
                  >
                    <Download className="w-3 h-3 mr-1" />
                    Download
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSymbolClick(symbol);
                    }}
                  >
                    <Eye className="w-3 h-3 mr-1" />
                    Details
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// --- Symbol Detail Modal Component
function SymbolDetailModal({ 
  symbol, 
  onClose, 
  selectedSvgFormat, 
  onSvgFormatChange, 
  onDownloadSvg 
}: {
  symbol: SymbolWithSvgs;
  onClose: () => void;
  selectedSvgFormat: keyof SvgFormats;
  onSvgFormatChange: (format: keyof SvgFormats) => void;
  onDownloadSvg: (path: string, name: string, format: string) => void;
}) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{symbol.name}</h2>
            <p className="text-gray-600">{symbol.category}</p>
          </div>
          <Button variant="outline" onClick={onClose}>
            ✕
          </Button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - SVG Display */}
            <div>
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <Layers className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">SVG Format:</span>
                </div>
                <div className="flex gap-2">
                  {(['centerline', 'fill', 'stroke'] as const).map((format) => (
                    <Button
                      key={format}
                      variant={selectedSvgFormat === format ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => onSvgFormatChange(format)}
                    >
                      {format.charAt(0).toUpperCase() + format.slice(1)}
                    </Button>
                  ))}
                </div>
              </div>

              {/* SVG Display */}
              <div className="aspect-square bg-gray-50 rounded-lg border mb-4 flex items-center justify-center">
                {symbol.svg_paths[selectedSvgFormat] ? (
                  <img
                    src={symbol.svg_paths[selectedSvgFormat]}
                    alt={`${symbol.name} ${selectedSvgFormat}`}
                    className="w-full h-full object-contain p-4"
                  />
                ) : (
                  <div className="text-gray-400 text-center">
                    <p>SVG not available</p>
                    <p className="text-sm">Format: {selectedSvgFormat}</p>
                  </div>
                )}
              </div>

              {/* Download Button */}
              {symbol.svg_paths[selectedSvgFormat] && (
                <Button
                  onClick={() => onDownloadSvg(
                    symbol.svg_paths[selectedSvgFormat]!,
                    symbol.name,
                    selectedSvgFormat
                  )}
                  className="w-full"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download {selectedSvgFormat.charAt(0).toUpperCase() + selectedSvgFormat.slice(1)} SVG
                </Button>
              )}
            </div>

            {/* Right Column - Codex Information */}
            <div>
              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid grid-cols-3">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="details">Details</TabsTrigger>
                  <TabsTrigger value="practices">Practices</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="pt-4 space-y-4">
                  {symbol.archetypal_role && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Archetypal Role</h4>
                      <p className="text-gray-700">{symbol.archetypal_role}</p>
                    </div>
                  )}
                  
                  {symbol.poetic_description && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Poetic Description</h4>
                      <p className="text-gray-700">{symbol.poetic_description}</p>
                    </div>
                  )}
                  
                  {symbol.meaning && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Meaning</h4>
                      <p className="text-gray-700">{symbol.meaning}</p>
                    </div>
                  )}
                  
                  {symbol.emotion_hex && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Emotional Resonance</h4>
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-4 h-4 rounded-full border border-gray-300"
                          style={{ backgroundColor: symbol.emotion_hex }}
                        />
                        <span className="text-gray-700">{symbol.emotion_category}</span>
                      </div>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="details" className="pt-4 space-y-4">
                  {symbol.mythic_roots && symbol.mythic_roots.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Mythic Roots</h4>
                      <div className="flex flex-wrap gap-2">
                        {symbol.mythic_roots.map((root, index) => (
                          <Badge key={index} variant="secondary">{root}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {symbol.related_symbols && symbol.related_symbols.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Related Symbols</h4>
                      <div className="flex flex-wrap gap-2">
                        {symbol.related_symbols.map((related, index) => (
                          <Badge key={index} variant="outline">{related}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {symbol.visual_invariants && symbol.visual_invariants.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Visual Invariants</h4>
                      <ul className="list-disc list-inside text-gray-700 space-y-1">
                        {symbol.visual_invariants.map((invariant, index) => (
                          <li key={index}>{invariant}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {symbol.psychological_functions && symbol.psychological_functions.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Psychological Functions</h4>
                      <ul className="list-disc list-inside text-gray-700 space-y-1">
                        {symbol.psychological_functions.map((func, index) => (
                          <li key={index}>{func}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="practices" className="pt-4 space-y-4">
                  {symbol.integration_practices && symbol.integration_practices.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Integration Practices</h4>
                      <ul className="list-disc list-inside text-gray-700 space-y-2">
                        {symbol.integration_practices.map((practice, index) => (
                          <li key={index} className="text-sm">{practice}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {symbol.usage && symbol.usage.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Usage</h4>
                      <ul className="list-disc list-inside text-gray-700 space-y-1">
                        {symbol.usage.map((use, index) => (
                          <li key={index}>{use}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {symbol.shadow_aspects && symbol.shadow_aspects.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Shadow Aspects</h4>
                      <ul className="list-disc list-inside text-gray-700 space-y-1">
                        {symbol.shadow_aspects.map((aspect, index) => (
                          <li key={index}>{aspect}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {symbol.transcendent_aspects && symbol.transcendent_aspects.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Transcendent Aspects</h4>
                      <ul className="list-disc list-inside text-gray-700 space-y-1">
                        {symbol.transcendent_aspects.map((aspect, index) => (
                          <li key={index}>{aspect}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
