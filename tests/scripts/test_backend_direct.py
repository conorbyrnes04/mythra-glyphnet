#!/usr/bin/env python3
"""
Direct test of the backend to debug shadow node generation.
"""

from glyph_curation_backend import GlyphCurationBackend

def test_backend_generation():
    """Test backend generation directly."""
    print("🎨 Testing backend generation directly...")
    
    backend = GlyphCurationBackend()
    
    # Test shadow node generation
    glyph_info = {
        'name': 'Pack',
        'style': 'shadow_celtic',
        'meaning': '',
        'interpretation': ''
    }
    
    print(f"🎨 Testing generation for: {glyph_info}")
    result = backend.generate_glyph_variants(glyph_info)
    print(f"🎨 Backend result: {result}")
    
    if result['success']:
        print(f"✅ Success! Generated {len(result['variants'])} variants")
        for variant in result['variants']:
            print(f"  - {variant}")
    else:
        print(f"❌ Failed: {result.get('error', 'Unknown error')}")

if __name__ == "__main__":
    test_backend_generation() 