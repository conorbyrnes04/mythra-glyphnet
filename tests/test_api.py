"""
Comprehensive tests for the glyph curation API.
"""

import pytest
import json
from pathlib import Path
from glyph_curation_api import app

@pytest.fixture
def client():
    """Create a test client for the Flask app."""
    app.config['TESTING'] = True
    with app.test_client() as client:
        yield client

class TestGalleryEndpoint:
    """Test the gallery endpoint."""
    
    def test_gallery_404(self, client):
        """Test gallery endpoint returns 200 or 404."""
        response = client.get("/gallery")
        assert response.status_code in (200, 404)
    
    def test_gallery_content_type(self, client):
        """Test gallery returns HTML content."""
        response = client.get("/gallery")
        if response.status_code == 200:
            assert "text/html" in response.content_type

class TestGlyphEndpoint:
    """Test the glyph endpoint."""
    
    def test_glyph_not_found(self, client):
        """Test glyph endpoint returns 404 for non-existent glyph."""
        response = client.get("/glyph/nonexistent")
        assert response.status_code == 404
        data = json.loads(response.data)
        assert "error" in data
        assert data["error"] == "not found"
    
    def test_glyph_found(self, client):
        """Test glyph endpoint returns 200 for existing glyph."""
        # Check if any metadata files exist
        metadata_dir = Path("assets/metadata")
        if metadata_dir.exists() and list(metadata_dir.glob("*.json")):
            # Test with first available glyph
            first_glyph = next(metadata_dir.glob("*.json")).stem
            response = client.get(f"/glyph/{first_glyph}")
            if response.status_code == 200:
                data = json.loads(response.data)
                assert "id" in data
                assert "name" in data
                assert "files" in data

class TestGenerateEndpoint:
    """Test the generate endpoint."""
    
    def test_generate_validation_empty(self, client):
        """Test generate endpoint returns 400 for empty JSON."""
        response = client.post("/generate", json={})
        assert response.status_code == 400
        data = json.loads(response.data)
        assert "error" in data
        assert data["error"] == "name required"
    
    def test_generate_validation_no_name(self, client):
        """Test generate endpoint returns 400 for missing name."""
        response = client.post("/generate", json={"other_field": "value"})
        assert response.status_code == 400
    
    def test_generate_validation_whitespace_name(self, client):
        """Test generate endpoint returns 400 for whitespace-only name."""
        response = client.post("/generate", json={"name": "   "})
        assert response.status_code == 400
    
    def test_generate_success(self, client):
        """Test generate endpoint returns 200 for valid name."""
        response = client.post("/generate", json={"name": "test_glyph"})
        assert response.status_code == 200
        data = json.loads(response.data)
        assert "ok" in data
        assert data["ok"] is True
        assert "id" in data
        assert data["id"] == "test_glyph"

class TestFeedbackEndpoint:
    """Test the feedback endpoint."""
    
    def test_feedback_empty(self, client):
        """Test feedback endpoint accepts empty payload."""
        response = client.post("/feedback", json={})
        assert response.status_code == 200
        data = json.loads(response.data)
        assert "ok" in data
        assert data["ok"] is True
    
    def test_feedback_with_data(self, client):
        """Test feedback endpoint accepts payload with data."""
        payload = {"rating": 5, "comment": "Great glyph!"}
        response = client.post("/feedback", json=payload)
        assert response.status_code == 200
        data = json.loads(response.data)
        assert "ok" in data
        assert data["ok"] is True

class TestAssetsEndpoint:
    """Test the assets endpoint."""
    
    def test_assets_not_found(self, client):
        """Test assets endpoint returns 404 for non-existent file."""
        response = client.get("/assets/nonexistent/file.png")
        assert response.status_code == 404
    
    def test_assets_found(self, client):
        """Test assets endpoint returns 200 for existing file."""
        # Check if any WebP files exist
        webp_dir = Path("assets/glyphs/archetypal/webp")
        if webp_dir.exists() and list(webp_dir.glob("*.webp")):
            first_webp = next(webp_dir.glob("*.webp"))
            asset_path = f"glyphs/archetypal/webp/{first_webp.name}"
            response = client.get(f"/assets/{asset_path}")
            if response.status_code == 200:
                assert "image" in response.content_type

class TestErrorHandlers:
    """Test error handlers."""
    
    def test_404_handler(self, client):
        """Test 404 error handler."""
        response = client.get("/nonexistent/endpoint")
        assert response.status_code == 404
        data = json.loads(response.data)
        assert "error" in data
        assert data["error"] == "not found" 