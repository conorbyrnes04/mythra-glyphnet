#!/usr/bin/env python3
"""
Test script for the minimal glyph API.
"""

import requests
import json

BASE_URL = "http://localhost:5000"

def test_gallery():
    """Test the gallery endpoint."""
    print("🎨 Testing /gallery endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/gallery")
        if response.status_code == 200:
            print("✅ Gallery endpoint working")
            print(f"   Content length: {len(response.text)} characters")
        else:
            print(f"❌ Gallery endpoint failed: {response.status_code}")
    except requests.exceptions.ConnectionError:
        print("❌ Could not connect to server. Is it running?")

def test_glyph():
    """Test the glyph endpoint."""
    print("\n🔍 Testing /glyph/air endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/glyph/air")
        if response.status_code == 200:
            data = response.json()
            print("✅ Glyph endpoint working")
            print(f"   Glyph name: {data.get('name')}")
            print(f"   Glyph ID: {data.get('id')}")
        else:
            print(f"❌ Glyph endpoint failed: {response.status_code}")
    except requests.exceptions.ConnectionError:
        print("❌ Could not connect to server. Is it running?")

def test_assets():
    """Test the assets endpoint."""
    print("\n🖼️ Testing /assets endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/assets/glyphs/archetypal/webp/air.webp")
        if response.status_code == 200:
            print("✅ Assets endpoint working")
            print(f"   Content type: {response.headers.get('content-type')}")
        else:
            print(f"❌ Assets endpoint failed: {response.status_code}")
    except requests.exceptions.ConnectionError:
        print("❌ Could not connect to server. Is it running?")

def main():
    """Run all tests."""
    print("🧪 Testing Minimal Glyph API")
    print("=" * 40)
    
    test_gallery()
    test_glyph()
    test_assets()
    
    print("\n🎯 Test complete!")
    print("To start the server, run: python3 glyph_curation_api.py")

if __name__ == "__main__":
    main() 