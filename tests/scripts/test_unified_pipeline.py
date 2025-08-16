#!/usr/bin/env python3
"""
Test script for the unified generation pipeline with SVG canonical support.
"""

from src.generators.archetypal import ArchetypalGenerator

def test_svg_canonical():
    """Test SVG canonical generation pipeline."""
    print("🎨 Testing SVG Canonical Pipeline")
    print("=" * 50)
    
    # Initialize with SVG canonical
    generator = ArchetypalGenerator(canonical="svg")
    
    # Show current settings
    generator.list_available_models()
    generator.list_canonical_formats()
    
    print("\n🔄 Testing format switching...")
    generator.set_canonical_format("png")
    generator.set_canonical_format("svg")
    
    print("\n✅ SVG Canonical Pipeline Test Complete!")

def test_png_canonical():
    """Test PNG canonical generation pipeline."""
    print("\n🎨 Testing PNG Canonical Pipeline")
    print("=" * 50)
    
    # Initialize with PNG canonical
    generator = ArchetypalGenerator(canonical="png")
    
    # Show current settings
    generator.list_available_models()
    generator.list_canonical_formats()
    
    print("\n✅ PNG Canonical Pipeline Test Complete!")

if __name__ == "__main__":
    test_svg_canonical()
    test_png_canonical()
    
    print("\n🎯 Unified Generation Pipeline Ready!")
    print("Use ArchetypalGenerator(canonical='svg') for SVG-first workflow")
    print("Use ArchetypalGenerator(canonical='png') for PNG-first workflow") 