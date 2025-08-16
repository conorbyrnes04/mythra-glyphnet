from glyph_curation_api import app
def test_gallery_404():
    c=app.test_client(); r=c.get("/gallery"); assert r.status_code in (200,404)
def test_generate_validation():
    c=app.test_client(); assert c.post("/generate", json={}).status_code==400 