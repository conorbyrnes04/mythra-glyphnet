"""
Archetypal Glyph Generator
Handles generation and processing of archetypal glyphs.
"""

import json
from pathlib import Path
from typing import Dict, Optional
from PIL import Image
import numpy as np
from shutil import move

from ..utils.model_interface import get_model
from ..processors.svg import SVGProcessor

def convert_to_transparent(input_path: Path, output_path: Path = None, threshold: int = 30):
    """Convert PNG with black background to transparent background."""
    try:
        # Load the image
        img = Image.open(input_path)
        
        # Convert to RGBA if not already
        if img.mode != 'RGBA':
            img = img.convert('RGBA')
        
        # Convert to numpy array for processing
        data = np.array(img)
        
        # Create a mask for black pixels (background)
        # Check if R, G, B are all below threshold (black)
        black_mask = np.all(data[:, :, :3] <= threshold, axis=2)
        
        # Set alpha channel to 0 for black pixels (transparent)
        data[black_mask, 3] = 0
        
        # Convert back to PIL Image
        transparent_img = Image.fromarray(data)
        
        # Save with transparent background
        if output_path is None:
            output_path = input_path
        
        transparent_img.save(output_path, 'PNG')
        
        print(f"✅ Converted to transparent background: {output_path.name}")
        return output_path
        
    except Exception as e:
        print(f"❌ Error converting to transparent: {e}")
        return None

class ArchetypalGenerator:
    def __init__(self, base_path: Path = Path("assets/glyphs/archetypal"), model_name: str = "meru", canonical: str = "svg"):
        """Initialize archetypal glyph generator."""
        self.base_path = base_path
        self.png_path = base_path / "png"  # Changed to PNG directory
        self.svg_path = base_path / "svg"
        self.colored_path = base_path / "colored"
        self.metadata_path = Path("assets/metadata")
        self.canonical = canonical  # "svg" | "png"
        
        # Ensure directories exist
        self.png_path.mkdir(parents=True, exist_ok=True)  # Changed to PNG
        self.svg_path.mkdir(parents=True, exist_ok=True)
        self.colored_path.mkdir(parents=True, exist_ok=True)
        self.metadata_path.mkdir(parents=True, exist_ok=True)
        
        # Cache for intermediate PNGs
        self.png_cache = Path("assets/_cache/png_intermediate")
        self.png_cache.mkdir(parents=True, exist_ok=True)
        
        # Initialize components with flexible model selection
        self.model = get_model(model_name)
        self.svg_processor = SVGProcessor()
        
        print(f"🎨 Archetypal Glyph Generator initialized with {model_name.upper()} model (canonical: {canonical})")
    
    def generate_glyph(self, name: str, meaning: str = "", interpretation: str = "", 
                      emotion_hex: str = "#000000", style: str = None) -> bool:
        """Generate a complete archetypal glyph with all variants."""
        try:
            name_lower = name.lower().replace(' ', '_')
            
            # Generate paths - use PNG instead of WebP
            png_file = self.png_path / f"{name_lower}.png"  # Changed to PNG
            svg_file = self.svg_path / f"{name_lower}.svg"
            colored_file = self.colored_path / f"{name_lower}_colored.svg"
            metadata_file = self.metadata_path / f"{name_lower}.json"
            
            # Create prompt based on model type
            if hasattr(self.model, 'create_celtic_prompt') and style:
                prompt = self.model.create_celtic_prompt(name, style, meaning, interpretation)
            else:
                prompt = self.model.create_archetypal_prompt(name, meaning, interpretation)
            
            if not self.model.generate_glyph(prompt, png_file):
                return False
            
            # Convert to transparent background
            print(f"🎨 Converting to transparent background...")
            transparent_file = convert_to_transparent(png_file)
            
            if transparent_file:
                # Use the transparent version
                png_file = transparent_file
                print(f"✅ Using transparent PNG for better force graph display")
            else:
                print(f"⚠️ Using original PNG (transparency conversion failed)")
            
            # SVG canonical path
            if self.canonical == "svg":
                svg_dir = Path("assets/glyphs/archetypal/svg")
                svg_dir.mkdir(parents=True, exist_ok=True)
                svg_path = svg_dir / f"{name_lower}.svg"
                from ..processors.svg import SVGProcessor
                SVGProcessor().png_to_svg(png_file, svg_path)  # use potrace path internally
                self._write_webp_preview(svg_path, name_lower)
                self._write_metadata(name_lower, meaning, interpretation, svg_path)
                try:
                    move(png_file, self.png_cache / png_file.name)  # keep originals in cache
                except Exception:
                    pass
                return True
            
            # else PNG canonical
            self._write_webp_preview(png_file, name_lower)
            self._write_metadata(name_lower, meaning, interpretation, png_file)
            return True
            
        except Exception as e:
            print(f"❌ Error generating {name} glyph: {e}")
            return False
    
    def _write_webp_preview(self, src_path: Path, slug: str):
        from PIL import Image
        out = Path("assets/glyphs/archetypal/webp"); out.mkdir(parents=True, exist_ok=True)
        tmp = Image.open(src_path if src_path.suffix.lower()==".png" else Image.open(src_path)).convert("RGBA")
        tmp.save(out/f"{slug}.webp", "WEBP", lossless=True)
    
    def _write_metadata(self, slug, meaning, interpretation, canonical_path: Path):
        meta_dir = Path("assets/metadata"); meta_dir.mkdir(parents=True, exist_ok=True)
        from datetime import datetime
        data = {
            "id": slug, "name": slug.title(),
            "meaning": meaning, "interpretation": interpretation,
            "emotion_hex": None,
            "files": {
                "canonical": str(canonical_path),
                "preview_webp": f"assets/glyphs/archetypal/webp/{slug}.webp",
            },
            "variants": [],
            "model": str(self.model.model_id),
            "prompt": getattr(self.model, "last_prompt", None),
            "seed": None,
            "created_at": datetime.utcnow().isoformat()+"Z",
        }
        (meta_dir/f"{slug}.json").write_text(__import__("json").dumps(data, indent=2))
    
    def generate_celtic_glyph(self, name: str, style: str = "celtic", meaning: str = "", 
                            interpretation: str = "", emotion_hex: str = "#FFD700") -> bool:
        """Generate a Celtic-style glyph with specific style."""
        try:
            name_lower = name.lower().replace(' ', '_')
            
            # Generate paths - use PNG instead of WebP
            png_file = self.png_path / f"{name_lower}.png"  # Changed to PNG
            svg_file = self.svg_path / f"{name_lower}.svg"
            colored_file = self.colored_path / f"{name_lower}_colored.svg"
            metadata_file = self.metadata_path / f"{name_lower}.json"
            
            # Create Celtic prompt
            if hasattr(self.model, 'create_celtic_prompt'):
                prompt = self.model.create_celtic_prompt(name, style, meaning, interpretation)
            else:
                # Fallback to regular prompt if Celtic interface not available
                prompt = self.model.create_archetypal_prompt(name, meaning, interpretation)
            
            if not self.model.generate_glyph(prompt, png_file):
                return False
            
            # Convert to transparent background
            print(f"🎨 Converting to transparent background...")
            transparent_file = convert_to_transparent(png_file)
            
            if transparent_file:
                # Use the transparent version
                png_file = transparent_file
                print(f"✅ Using transparent PNG for better force graph display")
            else:
                print(f"⚠️ Using original PNG (transparency conversion failed)")
            
            # SVG canonical path
            if self.canonical == "svg":
                svg_dir = Path("assets/glyphs/archetypal/svg")
                svg_dir.mkdir(parents=True, exist_ok=True)
                svg_path = svg_dir / f"{name_lower}.svg"
                from ..processors.svg import SVGProcessor
                SVGProcessor().png_to_svg(png_file, svg_path)  # use potrace path internally
                self._write_webp_preview(svg_path, name_lower)
                self._write_metadata(name_lower, meaning, interpretation, svg_path)
                try:
                    move(png_file, self.png_cache / png_file.name)  # keep originals in cache
                except Exception:
                    pass
                return True
            
            # else PNG canonical
            self._write_webp_preview(png_file, name_lower)
            self._write_metadata(name_lower, meaning, interpretation, png_file)
            return True
            
        except Exception as e:
            print(f"❌ Error generating Celtic {name} glyph: {e}")
            return False
    
    def repair_glyph(self, name: str) -> bool:
        """Repair existing glyph's SVG and colored versions."""
        try:
            name_lower = name.lower().replace(' ', '_')
            
            # Get file paths
            png_file = self.png_path / f"{name_lower}.png"  # Changed to PNG
            svg_file = self.svg_path / f"{name_lower}.svg"
            colored_file = self.colored_path / f"{name_lower}_colored.svg"
            metadata_file = self.metadata_path / f"{name_lower}.json"
            
            if not png_file.exists():
                print(f"❌ PNG file not found for {name}")
                return False
            
            # Load metadata for color information
            if metadata_file.exists():
                with open(metadata_file, 'r', encoding='utf-8') as f:
                    metadata = json.load(f)
                emotion_hex = metadata.get('emotion_hex', '#000000')
            else:
                emotion_hex = '#000000'
            
            # SVG canonical path
            if self.canonical == "svg":
                svg_dir = Path("assets/glyphs/archetypal/svg")
                svg_dir.mkdir(parents=True, exist_ok=True)
                svg_path = svg_dir / f"{name_lower}.svg"
                from ..processors.svg import SVGProcessor
                SVGProcessor().png_to_svg(png_file, svg_path)  # use potrace path internally
                self._write_webp_preview(svg_path, name_lower)
                self._write_metadata(name_lower, "", "", svg_path)
                try:
                    move(png_file, self.png_cache / png_file.name)  # keep originals in cache
                except Exception:
                    pass
                print(f"✅ Successfully repaired {name} glyph (SVG canonical)")
                return True
            
            # else PNG canonical
            self._write_webp_preview(png_file, name_lower)
            self._write_metadata(name_lower, "", "", png_file)
            print(f"✅ Successfully repaired {name} glyph (PNG canonical)")
            return True
            
        except Exception as e:
            print(f"❌ Error repairing {name} glyph: {e}")
            return False
    
    def set_canonical_format(self, canonical: str):
        """Set the canonical format for glyph generation."""
        if canonical not in ["svg", "png"]:
            print(f"❌ Invalid canonical format: {canonical}. Must be 'svg' or 'png'")
            return False
        
        self.canonical = canonical
        print(f"🔄 Canonical format set to: {canonical}")
        return True
    
    def get_canonical_format(self) -> str:
        """Get the current canonical format."""
        return self.canonical
    
    def get_glyph_info(self, name: str) -> Optional[Dict]:
        """Get information about a glyph."""
        try:
            name_lower = name.lower().replace(' ', '_')
            metadata_file = self.metadata_path / f"{name_lower}.json"
            
            if not metadata_file.exists():
                return None
            
            with open(metadata_file, 'r', encoding='utf-8') as f:
                return json.load(f)
                
        except Exception:
            return None
    
    def switch_model(self, model_name: str):
        """Switch to a different AI model."""
        try:
            self.model = get_model(model_name)
            print(f"🔄 Switched to {model_name.upper()} model")
        except Exception as e:
            print(f"❌ Error switching model: {e}")
    
    def list_available_models(self):
        """List all available models."""
        from ..utils.model_interface import MODEL_REGISTRY
        print("\n🤖 Available Models:")
        for name, model_class in MODEL_REGISTRY.items():
            print(f"  - {name}: {model_class.__name__}")
        print(f"  Current model: {self.model.__class__.__name__}")
        print(f"  Current canonical format: {self.canonical}")
    
    def list_canonical_formats(self):
        """List available canonical formats."""
        print("\n📁 Available Canonical Formats:")
        print("  - svg: Vector format, scalable, lightweight, preferred for web")
        print("  - png: Raster format, pixel-perfect, larger file size")
        print(f"  Current: {self.canonical}")
    
    def list_celtic_styles(self):
        """List available Celtic styles."""
        print("\n🎨 Available Celtic Styles:")
        print("  - celtic: Celtic ritual symbols with knotwork and spirals")
        print("  - gold_on_black: Ancient ritual symbols with sacred geometry") 