'use client';

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Download, Eye, Layers } from "lucide-react";
import InlineSVG from "@/components/InlineSVG";

// Sample data for immediate testing - using symbols that actually exist
const sampleSymbols = [
  {
    id: 1,
    name: "Lion",
    category: "animals",
    archetypal_role: "Solar King",
    emotion_category: "Majestic",
    emotion_hex: "#FFD700",
    poetic_description: "Lion embodies regal authority and solar power, representing courage, leadership, and the noble heart that rules with wisdom and strength.",
    svg_paths: {
      centerline: "/assets/glyphs/animals/svg/centerline/lion.celtic.centerline.svg",
      fill: "/assets/glyphs/animals/svg/fill/lion.celtic.fill.svg",
      stroke: "/assets/glyphs/animals/svg/stroke/lion.celtic.stroke.svg"
    }
  },
  {
    id: 2,
    name: "Eagle",
    category: "animals",
    archetypal_role: "Seer",
    emotion_category: "Majestic",
    emotion_hex: "#F5A623",
    poetic_description: "Eagle soars above the mundane, offering a divine perspective that transcends earthly limitations.",
    svg_paths: {
      centerline: "/assets/glyphs/animals/svg/centerline/eagle.celtic.centerline.svg",
      fill: "/assets/glyphs/animals/svg/fill/eagle.celtic.fill.svg",
      stroke: "/assets/glyphs/animals/svg/stroke/eagle.celtic.stroke.svg"
    }
  },
  {
    id: 3,
    name: "Fire",
    category: "elements",
    archetypal_role: "Transformer",
    emotion_category: "Passionate",
    emotion_hex: "#E74C3C",
    poetic_description: "Fire dances with primal energy, consuming the old to make way for the new, transforming everything it touches.",
    svg_paths: {
      centerline: "/assets/glyphs/elements/svg/centerline/fire.celtic.centerline.svg",
      fill: "/assets/glyphs/elements/svg/fill/fire.celtic.fill.svg",
      stroke: "/assets/glyphs/elements/svg/stroke/fire.celtic.stroke.svg"
    }
  }
];

export default function DemoSvgExplorer() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSvgFormat, setSelectedSvgFormat] = useState<'centerline' | 'fill' | 'stroke'>('fill');
  const [selectedSymbol, setSelectedSymbol] = useState<typeof sampleSymbols[0] | null>(null);

  const filteredSymbols = sampleSymbols.filter(symbol =>
    symbol.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    symbol.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    symbol.archetypal_role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDownloadSvg = (svgPath: string, symbolName: string, format: string) => {
    const link = document.createElement('a');
    link.href = svgPath;
    link.download = `${symbolName.toLowerCase()}_${format}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <h1 className="text-4xl font-bold text-amber-400 mb-2">Codex SVG Explorer Demo</h1>
        <p className="text-amber-200 text-lg">
          Explore {sampleSymbols.length} sample symbols with their SVG representations
        </p>
        <p className="text-sm text-amber-300 mt-2">
          ✨ Note: SVG files are loaded from your local assets directory
        </p>
      </div>

      {/* Search and Controls */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-amber-400 w-4 h-4" />
            <Input
              placeholder="Search symbols..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-medium text-amber-200">SVG Format:</span>
            <div className="flex gap-1">
              {(['fill', 'stroke', 'centerline'] as const).map((format) => (
                <Button
                  key={format}
                  variant={selectedSvgFormat === format ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedSvgFormat(format)}
                  className="text-xs px-2 py-1"
                >
                  {format.charAt(0).toUpperCase() + format.slice(1)}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Symbols Grid */}
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSymbols.map((symbol) => (
            <Card 
              key={symbol.id} 
                             className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105 bg-gray-800 border-gray-700 hover:bg-gray-700"
              onClick={() => setSelectedSymbol(symbol)}
            >
              <CardContent className="p-6">
                {/* SVG Display */}
                <div className="aspect-square bg-black rounded-xl border-2 border-amber-600 mb-4 flex items-center justify-center overflow-hidden">
                  {symbol.svg_paths[selectedSvgFormat] ? (
                    <img
                      src={symbol.svg_paths[selectedSvgFormat]}
                      alt={`${symbol.name} ${selectedSvgFormat}`}
                      className="w-full h-full object-contain p-4"
                      style={{ 
                        filter: `brightness(0) saturate(100%) invert(73%) sepia(55%) saturate(1353%) hue-rotate(14deg) brightness(103%) contrast(101%) drop-shadow(0 0 3px ${symbol.emotion_hex || "#fbbf24"}50)`
                      }}
                      onError={(e) => {
                        console.log(`Failed to load: ${symbol.svg_paths[selectedSvgFormat]}`);
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        const fallback = target.parentElement?.querySelector('.svg-fallback') as HTMLElement;
                        if (fallback) fallback.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div className="svg-fallback hidden items-center justify-center text-amber-400 text-sm">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-amber-800 rounded-full flex items-center justify-center mb-2">
                        <span className="text-2xl text-amber-200">{symbol.name.charAt(0)}</span>
                      </div>
                      <p>SVG not found</p>
                      <p className="text-xs">Format: {selectedSvgFormat}</p>
                      <p className="text-xs mt-1">Path: {symbol.svg_paths[selectedSvgFormat]}</p>
                    </div>
                  </div>
                </div>

                {/* Symbol Info */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <h3 className="text-xl font-bold text-amber-300">{symbol.name}</h3>
                    <Badge variant="outline" className="text-xs">
                      {symbol.category}
                    </Badge>
                  </div>
                  
                  {symbol.archetypal_role && (
                    <p className="text-sm text-amber-200 font-medium">{symbol.archetypal_role}</p>
                  )}
                  
                  {symbol.emotion_hex && (
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-4 h-4 rounded-full border-2 border-gray-300"
                        style={{ backgroundColor: symbol.emotion_hex }}
                      />
                      <span className="text-xs text-amber-300 font-medium">{symbol.emotion_category}</span>
                    </div>
                  )}
                  
                  {symbol.poetic_description && (
                    <p className="text-sm text-amber-100 line-clamp-3">
                      {symbol.poetic_description}
                    </p>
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
                          handleDownloadSvg(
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
                        setSelectedSymbol(symbol);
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

      {/* Symbol Detail Modal */}
      {selectedSymbol && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{selectedSymbol.name}</h2>
                <p className="text-gray-600">{selectedSymbol.category}</p>
              </div>
              <Button variant="outline" onClick={() => setSelectedSymbol(null)}>
                ✕
              </Button>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* SVG Display */}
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
                          onClick={() => setSelectedSvgFormat(format)}
                        >
                          {format.charAt(0).toUpperCase() + format.slice(1)}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="aspect-square bg-gray-50 rounded-lg border mb-4 flex items-center justify-center">
                    {selectedSymbol.svg_paths[selectedSvgFormat] ? (
                      <img
                        src={selectedSymbol.svg_paths[selectedSvgFormat]}
                        alt={`${selectedSymbol.name} ${selectedSvgFormat}`}
                        className="w-full h-full object-contain p-4"
                      />
                    ) : (
                      <div className="text-gray-400 text-center">
                        <p>SVG not available</p>
                        <p className="text-sm">Format: {selectedSvgFormat}</p>
                        <p className="text-xs mt-1">Path: {selectedSymbol.svg_paths[selectedSvgFormat]}</p>
                      </div>
                    )}
                  </div>

                  {selectedSymbol.svg_paths[selectedSvgFormat] && (
                    <Button
                      onClick={() => handleDownloadSvg(
                        selectedSymbol.svg_paths[selectedSvgFormat]!,
                        selectedSymbol.name,
                        selectedSvgFormat
                      )}
                      className="w-full"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download {selectedSvgFormat.charAt(0).toUpperCase() + selectedSvgFormat.slice(1)} SVG
                    </Button>
                  )}
                </div>

                {/* Symbol Details */}
                <div className="space-y-4">
                  {selectedSymbol.archetypal_role && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Archetypal Role</h4>
                      <p className="text-gray-700">{selectedSymbol.archetypal_role}</p>
                    </div>
                  )}
                  
                  {selectedSymbol.poetic_description && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Poetic Description</h4>
                      <p className="text-gray-700">{selectedSymbol.poetic_description}</p>
                    </div>
                  )}
                  
                  {selectedSymbol.emotion_hex && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Emotional Resonance</h4>
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-4 h-4 rounded-full border border-gray-300"
                          style={{ backgroundColor: selectedSymbol.emotion_hex }}
                        />
                        <span className="text-gray-700">{selectedSymbol.emotion_category}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
