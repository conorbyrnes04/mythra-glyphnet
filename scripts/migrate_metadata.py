#!/usr/bin/env python3
"""
Migration script to update existing metadata files to conform to the new schema.
"""

import json
import pathlib
from datetime import datetime

def migrate_metadata_file(file_path: pathlib.Path):
    """Migrate a single metadata file to the new schema."""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            old_data = json.load(f)
        
        # Extract filename without extension as ID
        file_id = file_path.stem
        
        # Create new metadata structure
        new_data = {
            "id": file_id,
            "name": old_data.get("name", file_id.title()),
            "meaning": old_data.get("meaning", ""),
            "interpretation": old_data.get("interpretation", ""),
            "emotion_hex": old_data.get("emotion_hex"),
            "files": {
                "canonical": old_data.get("files", {}).get("svg", f"assets/glyphs/archetypal/svg/{file_id}.svg"),
                "preview_webp": old_data.get("files", {}).get("webp", f"assets/glyphs/archetypal/webp/{file_id}.webp")
            },
            "variants": [],
            "model": None,
            "prompt": None,
            "seed": None,
            "created_at": datetime.utcnow().isoformat() + "Z"
        }
        
        # Write updated metadata
        with open(file_path, 'w', encoding='utf-8') as f:
            json.dump(new_data, f, indent=2)
        
        print(f"✅ Migrated: {file_path.name}")
        return True
        
    except Exception as e:
        print(f"❌ Failed to migrate {file_path.name}: {e}")
        return False

def main():
    """Migrate all metadata files in assets/metadata/."""
    metadata_dir = pathlib.Path("assets/metadata")
    
    if not metadata_dir.exists():
        print("❌ Metadata directory not found: assets/metadata/")
        return
    
    # Find all JSON files
    json_files = list(metadata_dir.glob("*.json"))
    
    if not json_files:
        print("ℹ️ No metadata files found to migrate")
        return
    
    print(f"🔄 Migrating {len(json_files)} metadata files...")
    
    success_count = 0
    for json_file in sorted(json_files):
        if migrate_metadata_file(json_file):
            success_count += 1
    
    print(f"\n✅ Migration complete: {success_count}/{len(json_files)} files migrated")
    
    # Validate the migrated files
    print("\n🔍 Validating migrated files...")
    import subprocess
    result = subprocess.run(["python3", "scripts/validate_metadata.py"], 
                          capture_output=True, text=True)
    print(result.stdout)
    
    if result.returncode == 0:
        print("🎉 All metadata files now conform to the schema!")
    else:
        print("⚠️ Some validation errors remain")

if __name__ == "__main__":
    main() 