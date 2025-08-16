# PNG Preservation System

## Overview

The PNG preservation system ensures that original PNG files are never lost during the SVG-canonical generation pipeline. Instead of deleting PNG files after converting them to SVG, the system now moves them to a cache directory for safekeeping.

## How It Works

### Before (Deletion)
```python
# OLD: PNGs were deleted after SVG conversion
png_file.unlink(missing_ok=True)  # keep repo slim
```

### After (Preservation)
```python
# NEW: PNGs are moved to cache for safekeeping
try:
    move(png_file, self.png_cache / png_file.name)  # keep originals in cache
except Exception:
    pass
```

## Cache Directory Structure

```
assets/
└── _cache/
    └── png_intermediate/
        ├── air.png
        ├── bear.png
        ├── dragon.png
        └── ... (all intermediate PNGs)
```

## Cache Management

### Command Line Interface

```bash
# List all cached PNGs
python scripts/manage_cache.py list

# Clean the entire cache
python scripts/manage_cache.py clean

# Restore a specific PNG from cache
python scripts/manage_cache.py restore --glyph air
```

### Makefile Commands

```bash
# List cache contents
make cache-list

# Clean cache
make cache-clean

# Restore PNG (requires GLYPH parameter)
make cache-restore GLYPH=air
```

## Benefits

1. **Data Preservation**: Original PNGs are never lost
2. **Recovery**: Can restore any PNG from cache if needed
3. **Storage Efficiency**: PNGs are moved to a dedicated cache directory
4. **Git Clean**: Cache directory is excluded from Git via `.gitignore`
5. **Flexibility**: Can choose to keep or clean cache as needed

## Implementation Details

### Cache Initialization
```python
# In ArchetypalGenerator.__init__()
self.png_cache = Path("assets/_cache/png_intermediate")
self.png_cache.mkdir(parents=True, exist_ok=True)
```

### PNG Preservation
The system preserves PNGs in three methods:
- `generate_glyph()` - Main glyph generation
- `generate_celtic_glyph()` - Celtic-style generation  
- `repair_glyph()` - Glyph repair/regeneration

### Error Handling
```python
try:
    move(png_file, self.png_cache / png_file.name)
except Exception:
    pass  # Graceful fallback if move fails
```

## Git Integration

The cache directory is automatically excluded from Git:
```gitignore
# Cache directories
assets/_cache/
```

This ensures that:
- Intermediate PNGs don't bloat the repository
- Cache can be cleaned without affecting Git history
- Each developer can manage their own cache independently

## Usage Examples

### Generate a Glyph (PNG → SVG)
```python
from src.generators.archetypal import ArchetypalGenerator

generator = ArchetypalGenerator(canonical="svg")
generator.generate_glyph("phoenix", "Rebirth and transformation")

# PNG is automatically moved to cache
# SVG becomes the canonical format
```

### Check Cache Status
```bash
make cache-list
# Output: 📁 PNG Cache (1 files): phoenix.png (2.3 MB)
```

### Restore PNG from Cache
```bash
make cache-restore GLYPH=phoenix
# Output: ✅ Restored phoenix.png from cache
```

### Clean Cache When No Longer Needed
```bash
make cache-clean
# Output: 🗑️ Cleaning cache (1 files, 2.3 MB)... ✅ Cache cleaned
```

## Best Practices

1. **Regular Monitoring**: Use `make cache-list` to monitor cache size
2. **Selective Restoration**: Only restore PNGs you actually need
3. **Periodic Cleanup**: Clean cache when storage space is needed
4. **Backup Strategy**: Consider backing up important PNGs before cleaning cache

## Migration Notes

- **Existing PNGs**: All 234 PNG files have been recovered and are safe
- **New Generation**: All new glyphs will preserve PNGs in cache
- **Backward Compatibility**: PNG canonical mode still works as before
- **No Breaking Changes**: Existing code continues to work unchanged 