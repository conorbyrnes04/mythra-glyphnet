#!/usr/bin/env python3
"""
Direct test of glyph generation to debug shadow node issues.
"""

import sys
from pathlib import Path

# Add src to path
sys.path.append(str(Path(__file__).parent / "src"))

from utils.shadow_node_utils import load_shadow_nodes, is_shadow_node
from utils.model_interface import CelticInterface

def test_direct_generation():
    """Test direct generation of shadow glyphs."""
    print("🎨 Testing direct shadow glyph generation...")
    
    # Load shadow nodes
    shadow_nodes = load_shadow_nodes()
    print(f"📋 Loaded {len(shadow_nodes)} shadow nodes")
    
    # Test shadow node
    test_symbol = "Pack"
    is_shadow = is_shadow_node(test_symbol, shadow_nodes)
    print(f"🔍 {test_symbol} is shadow: {is_shadow}")
    
    if is_shadow:
        # Create Celtic interface
        celtic_interface = CelticInterface()
        
        # Test shadow prompt generation
        shadow_prompt = celtic_interface.create_celtic_prompt(test_symbol, "shadow_celtic")
        print(f"📝 Shadow prompt for {test_symbol}:")
        print(f"   {shadow_prompt[:200]}...")
        
        # Test regular prompt generation
        regular_prompt = celtic_interface.create_celtic_prompt(test_symbol, "celtic_enhanced")
        print(f"📝 Regular prompt for {test_symbol}:")
        print(f"   {regular_prompt[:200]}...")
        
        # Test generation (this might take a while)
        print(f"\n🎨 Attempting to generate {test_symbol}...")
        try:
            output_path = Path("test_pack_glyph.png")
            success = celtic_interface.generate_glyph(shadow_prompt, output_path)
            print(f"✅ Generation {'succeeded' if success else 'failed'}")
            if output_path.exists():
                print(f"📁 Output file exists: {output_path}")
            else:
                print(f"❌ Output file missing: {output_path}")
        except Exception as e:
            print(f"❌ Generation error: {e}")

if __name__ == "__main__":
    test_direct_generation() 