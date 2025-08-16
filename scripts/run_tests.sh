#!/usr/bin/env bash
set -euo pipefail

echo "🧪 Running Tests and Validation"
echo "=" * 50

# Run pytest
echo "📋 Running pytest..."
pytest tests/ -v --tb=short

# Validate metadata
echo -e "\n🔍 Validating metadata..."
python scripts/validate_metadata.py

# Build gallery
echo -e "\n🎨 Building gallery..."
python tools/gallery/rebuild_gallery.py

# Check gallery output
echo -e "\n✅ Checking gallery output..."
if [ -f "dist/gallery/index.html" ]; then
    echo "✓ Gallery built successfully"
    echo "  Size: $(wc -c < dist/gallery/index.html) bytes"
else
    echo "✗ Gallery build failed"
    exit 1
fi

echo -e "\n🎉 All tests and checks passed!" 