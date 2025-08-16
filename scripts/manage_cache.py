#!/usr/bin/env python3
"""
Cache management script for PNG intermediate files.
"""

import argparse
import shutil
from pathlib import Path

def list_cache():
    """List all files in the PNG cache."""
    cache_dir = Path("assets/_cache/png_intermediate")
    if not cache_dir.exists():
        print("❌ Cache directory does not exist")
        return
    
    files = list(cache_dir.glob("*.png"))
    if not files:
        print("ℹ️ Cache is empty")
        return
    
    print(f"📁 PNG Cache ({len(files)} files):")
    total_size = sum(f.stat().st_size for f in files)
    print(f"   Total size: {total_size / (1024*1024):.1f} MB")
    print()
    
    for f in sorted(files):
        size = f.stat().st_size / 1024  # KB
        print(f"   {f.name} ({size:.1f} KB)")

def clean_cache():
    """Clean the PNG cache directory."""
    cache_dir = Path("assets/_cache/png_intermediate")
    if not cache_dir.exists():
        print("❌ Cache directory does not exist")
        return
    
    files = list(cache_dir.glob("*.png"))
    if not files:
        print("ℹ️ Cache is already empty")
        return
    
    total_size = sum(f.stat().st_size for f in files)
    print(f"🗑️ Cleaning cache ({len(files)} files, {total_size / (1024*1024):.1f} MB)...")
    
    for f in files:
        f.unlink()
    
    print("✅ Cache cleaned")

def restore_from_cache(glyph_name: str):
    """Restore a PNG file from cache to the main PNG directory."""
    cache_dir = Path("assets/_cache/png_intermediate")
    png_dir = Path("assets/glyphs/archetypal/png")
    
    if not cache_dir.exists():
        print("❌ Cache directory does not exist")
        return
    
    # Find the file in cache
    cache_file = cache_dir / f"{glyph_name.lower().replace(' ', '_')}.png"
    if not cache_file.exists():
        print(f"❌ File not found in cache: {glyph_name}")
        return
    
    # Restore to PNG directory
    target_file = png_dir / cache_file.name
    try:
        shutil.move(str(cache_file), str(target_file))
        print(f"✅ Restored {cache_file.name} from cache")
    except Exception as e:
        print(f"❌ Error restoring file: {e}")

def main():
    parser = argparse.ArgumentParser(description="Manage PNG cache directory")
    parser.add_argument("action", choices=["list", "clean", "restore"], 
                       help="Action to perform")
    parser.add_argument("--glyph", "-g", help="Glyph name for restore action")
    
    args = parser.parse_args()
    
    if args.action == "list":
        list_cache()
    elif args.action == "clean":
        clean_cache()
    elif args.action == "restore":
        if not args.glyph:
            print("❌ Glyph name required for restore action")
            return
        restore_from_cache(args.glyph)

if __name__ == "__main__":
    main() 