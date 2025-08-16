setup:
	python -m pip install -U pip && pip install -r requirements.txt

run:
	FLASK_DEBUG=1 python glyph_curation_api.py

prod:
	gunicorn -w 2 -b 0.0.0.0:8000 glyph_curation_api:app

gallery:
	python tools/gallery/rebuild_gallery.py

validate:
	python scripts/validate_metadata.py

vector-fill-stroke:
	bash tools/vector/png2svg_batch.sh assets/glyphs/archetypal/png/*.png 