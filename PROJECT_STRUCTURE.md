# Project Structure

## Overview

The project has been reorganized for clarity, maintainability, and logical separation of concerns.

## Directory Structure

```
mythra-glyphnet/
├── assets/                          # All visual assets
│   ├── _cache/                      # Intermediate files, experiments, tmp
│   │   └── png_intermediate/        # PNG cache (from PNG preservation system)
│   ├── glyphs/                      # Glyph collections
│   │   ├── archetypal/              # Main archetypal glyphs
│   │   │   ├── svg/                 # Canonical vector format
│   │   │   ├── webp/                # Preview images
│   │   │   ├── png/                 # Original PNGs (read-only)
│   │   │   ├── colored/             # Colored variants
│   │   │   └── backups/             # Versioned backups
│   │   ├── celtic/                  # Celtic-style glyphs
│   │   └── meru/                    # MERU model glyphs
│   └── metadata/                    # Glyph metadata
├── data/                            # Data exports and imports
│   └── exports/                     # JSON exports, codex files
├── demos/                           # HTML demo files
│   ├── celtic_dreamscape_display.html
│   └── glyph_curation_app.html
├── docs/                            # All documentation
│   ├── README.md                    # Main project documentation
│   ├── PNG_PRESERVATION_SYSTEM.md   # PNG caching system docs
│   └── [other documentation files]
├── prompts/                         # AI prompt management
│   ├── archetypal/                  # Canonical prompt templates
│   │   └── meru.json               # MERU model prompts
│   ├── styles/                      # Style-specific prompts
│   │   └── celtic.json             # Celtic style prompts
│   └── archived/                    # Old/experimental prompts
│       └── meru_old.py             # Previous MERU prompts
├── scripts/                         # Utility and management scripts
│   ├── convert_to_transparent.py
│   ├── create_optimized_structure.py
│   ├── improve_celtic_quality.py
│   ├── manage_cache.py              # PNG cache management
│   ├── migrate_metadata.py
│   ├── run_tests.sh
│   ├── serve_celtic_dreamscape.py
│   └── validate_metadata.py
├── src/                             # Core application code
│   ├── generators/                  # Glyph generation logic
│   ├── processors/                  # Image processing
│   └── utils/                       # Utility modules
├── tests/                           # Test suite
│   ├── integration/                 # Integration tests
│   ├── scripts/                     # Test scripts
│   ├── test_api.py                  # API tests
│   ├── test_api_smoke.py           # Smoke tests
│   └── pytest.ini                  # Test configuration
├── tools/                           # External tool integrations
│   ├── gallery/                     # Gallery generation
│   ├── vector/                      # Vector processing tools
│   └── optimize_png_sizes.py
├── .github/                         # CI/CD workflows
├── .gitignore                       # Git exclusions
├── Makefile                         # Development commands
├── requirements.txt                  # Python dependencies
├── glyph_curation_api.py            # Main API server
└── glyph_curation_backend.py        # Backend logic
```

## Key Principles

### 1. **Asset Organization**
- **`svg/`**: Canonical vector format (primary)
- **`webp/`**: Preview images (lightweight)
- **`png/`**: Original PNGs (read-only, preserved)
- **`_cache/`**: Intermediate files, experiments, temporary

### 2. **Prompt Management**
- **`archetypal/`**: Canonical, production-ready prompts
- **`styles/`**: Style-specific prompt variations
- **`archived/`**: Old/experimental prompts (preserved, not deleted)

### 3. **Code Organization**
- **`src/`**: Core application logic
- **`scripts/`**: Utility and management scripts
- **`tests/`**: Comprehensive test suite
- **`tools/`**: External tool integrations

### 4. **Documentation**
- **`docs/`**: All project documentation
- **`README.md`**: Main project overview
- **Specialized docs**: PNG preservation, system guides, etc.

## File Protection

### PNG Originals (Read-Only)
```bash
chmod -R a-w assets/glyphs/archetypal/png
```
- PNG files are protected from accidental modification
- Use cache system for intermediate processing
- Original quality preserved for future reference

### Cache Management
```bash
make cache-list      # View cached PNGs
make cache-clean     # Clean cache when needed
make cache-restore   # Restore specific PNGs
```

## Development Workflow

### 1. **Asset Generation**
```bash
# Generate new glyphs (PNG → SVG → WebP)
python src/generators/archetypal.py

# PNGs automatically cached, not deleted
# SVG becomes canonical format
# WebP previews generated automatically
```

### 2. **Testing**
```bash
# Run full test suite
make run-tests

# Run specific test categories
pytest tests/unit/           # Unit tests
pytest tests/integration/    # Integration tests
pytest tests/scripts/        # Script tests
```

### 3. **Prompt Management**
```bash
# Add new canonical prompts
vim prompts/archetypal/new_style.json

# Archive old prompts
git mv prompts/old_prompt.json prompts/archived/
```

### 4. **Cache Operations**
```bash
# Monitor cache usage
make cache-list

# Clean when storage needed
make cache-clean

# Restore specific assets
make cache-restore GLYPH=phoenix
```

## Benefits of New Structure

1. **Clarity**: Logical separation of concerns
2. **Maintainability**: Easy to find and modify specific components
3. **Scalability**: Clear structure for adding new features
4. **Protection**: Original assets preserved and protected
5. **Testing**: Comprehensive test organization
6. **Documentation**: Centralized and organized
7. **Development**: Clear workflow and tooling

## Migration Notes

- All existing files have been preserved and reorganized
- No data loss during reorganization
- Git history maintained for all file moves
- PNG preservation system fully integrated
- Test suite reorganized for better coverage
- Documentation centralized and accessible 