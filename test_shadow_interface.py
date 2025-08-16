#!/usr/bin/env python3
"""
Test script to verify shadow node functionality in the interface.
"""

import requests
import json
from pathlib import Path

def test_shadow_node_detection():
    """Test shadow node detection."""
    print("🔍 Testing shadow node detection...")
    
    # Load shadow nodes
    with open('symbolic_shadow_nodes.json', 'r') as f:
        shadow_data = json.load(f)
    
    shadow_symbols = [node['id'] for node in shadow_data]
    print(f"📋 Found {len(shadow_symbols)} shadow symbols")
    
    # Test some examples
    test_symbols = ["Pack", "Cave", "Trickster", "Wolf", "Lion", "Bear"]
    
    for symbol in test_symbols:
        is_shadow = symbol in shadow_symbols
        print(f"  {symbol}: {'🔄 Shadow' if is_shadow else '✅ Regular'}")
    
    return shadow_symbols

def test_api_generation():
    """Test API generation for shadow nodes."""
    print("\n🎨 Testing API generation...")
    
    api_base = "http://localhost:5002/api"
    
    # Test shadow node generation
    test_shadow = "Pack"
    
    try:
        response = requests.post(f"{api_base}/generate", json={
            "glyph_info": {
                "name": test_shadow,
                "style": "shadow_celtic"
            },
            "force_regenerate": True
        })
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Generated shadow glyph for {test_shadow}")
            print(f"   Success: {data.get('success')}")
            print(f"   Is Shadow: {data.get('is_shadow')}")
            print(f"   Variants: {len(data.get('variants', []))}")
        else:
            print(f"❌ Error: {response.status_code} - {response.text}")
            
    except Exception as e:
        print(f"❌ Connection error: {e}")

def test_variants_endpoint():
    """Test variants endpoint for shadow nodes."""
    print("\n📋 Testing variants endpoint...")
    
    api_base = "http://localhost:5002/api"
    test_symbols = ["Pack", "Wolf", "Lion"]
    
    for symbol in test_symbols:
        try:
            response = requests.get(f"{api_base}/variants/{symbol}")
            
            if response.status_code == 200:
                data = response.json()
                existing = data.get('existing_variants', 0)
                print(f"  {symbol}: {existing} variants found")
            else:
                print(f"  {symbol}: Error {response.status_code}")
                
        except Exception as e:
            print(f"  {symbol}: Connection error {e}")

if __name__ == "__main__":
    print("🧪 Testing Shadow Node Interface Functionality\n")
    
    # Test shadow node detection
    shadow_symbols = test_shadow_node_detection()
    
    # Test API endpoints
    test_api_generation()
    test_variants_endpoint()
    
    print("\n✅ Shadow node interface tests complete!") 