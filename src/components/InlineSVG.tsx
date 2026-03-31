import { useEffect, useState } from "react";

interface InlineSVGProps {
  src?: string;
  hex?: string;
  size?: number;
  minStroke?: number;
  className?: string;
}

export function InlineSVG({ 
  src, 
  hex = "#fbbf24", // amber-400 default
  size = 96, 
  minStroke = 2.25,
  className = ""
}: InlineSVGProps) {
  const [svg, setSvg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!src) {
      setSvg(null);
      return;
    }

    setLoading(true);
    fetch(src)
      .then(r => {
        if (!r.ok) throw new Error(`Failed to load SVG: ${r.status}`);
        return r.text();
      })
      .then(txt => {
        // Minimal processing - just replace stroke colors for CSS control
        const styled = txt
          // Replace hardcoded stroke colors with currentColor for CSS control
          .replace(/stroke="#[^"]*"/g, 'stroke="currentColor"')
          // Remove explicit width/height to let container control size
          .replace(/(<svg[^>]*)\s+width="[^"]*"/g, '$1')
          .replace(/(<svg[^>]*)\s+height="[^"]*"/g, '$1');
        
        setSvg(styled);
        setLoading(false);
      })
      .catch(err => {
        console.warn(`Failed to load SVG from ${src}:`, err);
        setSvg(null);
        setLoading(false);
      });
  }, [src, minStroke]);

  if (!src) {
    return (
      <div 
        className={`flex items-center justify-center text-2xl font-bold ${className}`}
        style={{ 
          width: size, 
          height: size, 
          color: hex,
          opacity: 0.5 
        }}
      >
        ?
      </div>
    );
  }

  if (loading) {
    return (
      <div 
        className={`flex items-center justify-center ${className}`}
        style={{ width: size, height: size }}
      >
        <div className="animate-spin w-6 h-6 border-2 border-amber-400 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!svg) {
    return (
      <div 
        className={`flex items-center justify-center text-xl font-bold ${className}`}
        style={{ 
          width: size, 
          height: size, 
          color: hex,
          opacity: 0.3 
        }}
      >
        ✗
      </div>
    );
  }

  return (
    <div
      className={`svg-container ${className}`}
      style={{ 
        width: size, 
        height: size, 
        color: hex 
      }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

export default InlineSVG;
