#!/usr/bin/env python3
"""
Test script for shadow node functionality in glyph generation.
"""

import sys
from pathlib import Path

# Add src to path
sys.path.append(str(Path(__file__).parent / "src"))

from utils.shadow_node_utils import load_shadow_nodes, is_shadow_node, create_enhanced_shadow_prompt, get_shadow_node_info
from utils.model_interface import CelticInterface

def test_shadow_node_loading():
    """Test loading shadow nodes."""
    print("🔍 Testing shadow node loading...")
    
    shadow_info = get_shadow_node_info()
    print(f"📊 Shadow node info: {shadow_info}")
    
    shadow_nodes = load_shadow_nodes()
    print(f"📋 Loaded {len(shadow_nodes)} shadow nodes")
    
    # Test some examples
    test_symbols = ["Pack", "Cave", "Trickster", "Wolf", "Lion", "Bear"]
    
    for symbol in test_symbols:
        is_shadow = is_shadow_node(symbol, shadow_nodes)
        status = "🌑 SHADOW" if is_shadow else "✅ DEFINED"
        print(f"  {symbol}: {status}")
    
    return shadow_nodes

def test_shadow_prompts():
    """Test shadow prompt generation."""
    print("\n🎨 Testing shadow prompt generation...")
    
    celtic_interface = CelticInterface()
    
    # Test shadow nodes
    shadow_symbols = ["Pack", "Cave", "Trickster"]
    
    for symbol in shadow_symbols:
        print(f"\n📝 Shadow prompt for '{symbol}':")
        prompt = celtic_interface.create_celtic_prompt(symbol)
        print(f"  {prompt[:100]}...")
    
    # Test regular nodes
    regular_symbols = ["Wolf", "Lion", "Bear"]
    
    for symbol in regular_symbols:
        print(f"\n📝 Regular prompt for '{symbol}':")
        prompt = celtic_interface.create_celtic_prompt(symbol)
        print(f"  {prompt[:100]}...")

def test_prompt_comparison():
    """Compare shadow vs regular prompts."""
    print("\n⚖️  Comparing shadow vs regular prompts...")
    
    celtic_interface = CelticInterface()
    
    # Test a shadow node
    shadow_symbol = "Pack"
    shadow_prompt = celtic_interface.create_celtic_prompt(shadow_symbol)
    
    # Test a regular node
    regular_symbol = "Wolf"
    regular_prompt = celtic_interface.create_celtic_prompt(regular_symbol)
    
    print(f"\n🌑 Shadow prompt for '{shadow_symbol}':")
    print(f"  {shadow_prompt}")
    
    print(f"\n✅ Regular prompt for '{regular_symbol}':")
    print(f"  {regular_prompt}")
    
    # Check if they're different
    if shadow_prompt != regular_prompt:
        print("\n✅ SUCCESS: Shadow and regular prompts are different!")
    else:
        print("\n❌ ERROR: Shadow and regular prompts are the same!")

def main():
    """Run all tests."""
    print("🧪 Testing Shadow Node Functionality")
    print("=" * 50)
    
    try:
        # Test 1: Load shadow nodes
        shadow_nodes = test_shadow_node_loading()
        
        # Test 2: Generate shadow prompts
        test_shadow_prompts()
        
        # Test 3: Compare prompts
        test_prompt_comparison()
        
        print("\n🎉 All tests completed successfully!")
        
    except Exception as e:
        print(f"\n❌ Test failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main() 