#!/usr/bin/env python3
import json, sys, pathlib
from jsonschema import validate, ValidationError
schema = json.load(open("schema/metadata.schema.json"))
root = pathlib.Path("assets/metadata")
errors=0
for f in sorted(root.glob("*.json")):
  try: validate(instance=json.load(open(f)), schema=schema)
  except ValidationError as e:
    errors+=1; print("❌", f, "-", e.message)
print("✓ OK" if errors==0 else f"✗ {errors} file(s) invalid")
sys.exit(1 if errors else 0) 