#!/usr/bin/env python3
"""
Flask API for Glyph Curation with Custom Feedback
"""

from flask import Flask, request, jsonify, send_from_directory
from pathlib import Path
import json

app = Flask(__name__)

@app.get("/gallery")
def gallery():
    html = Path("dist/gallery/index.html")
    if not html.exists(): return jsonify(error="gallery not built"), 404
    return html.read_text()

@app.get("/glyph/<gid>")
def glyph(gid):
    m = Path(f"assets/metadata/{gid}.json")
    if not m.exists(): return jsonify(error="not found"), 404
    return jsonify(json.loads(m.read_text()))

@app.get("/assets/<path:filename>")
def serve_assets(filename):
    """Serve static assets (WebP images, etc.)"""
    return send_from_directory("assets", filename)

@app.post("/generate")
def generate():
    data = request.get_json(force=True, silent=True) or {}
    name = (data.get("name") or "").strip()
    if not name: return jsonify(error="name required"), 400
    # call your ArchetypalGenerator here
    return jsonify(ok=True, id=name)

@app.post("/feedback")
def feedback():
    payload = request.get_json(force=True, silent=True) or {}
    # persist simple feedback to logs/feedback.jsonl
    Path("logs").mkdir(exist_ok=True)
    with open("logs/feedback.jsonl","a") as f: f.write(json.dumps(payload)+"\n")
    return jsonify(ok=True)

@app.errorhandler(404)
def not_found(error):
    return jsonify(error="not found"), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify(error="internal server error"), 500

if __name__ == "__main__":
    print("🚀 Starting Minimal Glyph API Server...")
    print("=" * 50)
    print("📡 API Endpoints:")
    print("  GET  /gallery - View glyph gallery")
    print("  GET  /glyph/<id> - Get glyph metadata")
    print("  POST /generate - Generate new glyph")
    print("  POST /feedback - Submit feedback")
    print("=" * 50)
    print("🌐 Server will run on: http://localhost:5000")
    print("🛑 Press Ctrl+C to stop the server")
    print("=" * 50)
    
    app.run(host='0.0.0.0', port=5000, debug=True) 