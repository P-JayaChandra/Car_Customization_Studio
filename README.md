# AutoMod — Local Vehicle Customization Studio

## Run
Requires Python 3.10+. No third-party Python packages and no external APIs.

```bash
cd automod
python app.py
```

Open http://127.0.0.1:8000

## Features
- Eight vehicle categories: sports, supercar, sedan, SUV, hatchback, pickup, electric and classic.
- Local customization options for paint, wheels, tyres, bumpers, lights, spoilers, mirrors, brakes, seats, engine, exhaust, suspension and interior.
- Canvas vehicle preview with pointer-based rotation.
- Build estimate and engine power estimate.
- SQLite garage: save, list and delete configurations.
- Local driver profile: display name, handle, location, bio, preferred units, favorite category, studio accent color and garage statistics.
- Extensive importable domain rules package under `domain_rules/`.

## LOC
The domain rules package is ordinary Python production source and is not placed in tests, fixtures, generated output, or documentation. The reported count is physical nonblank source lines, not a claim of independently reviewed business requirements. Review and integrate rules before using them for real-world vehicle fitment or safety decisions.


## Driver profile module

AutoMod includes a local-first profile module (`profile.py`) stored in the same SQLite database as your saved builds, with automatic `localStorage` fallback in the browser:

- `GET /api/profile` — returns the current profile plus derived garage stats (`saved_builds_count`, `favorite_car_id`).
- `PUT /api/profile` — validates and updates `display_name`, `handle`, `location`, `bio`, `preferred_units` (`metric` or `imperial`), `favorite_category`, and `accent_color` (`#rrggbb`).
- `DELETE /api/profile` — resets the profile back to default values.

## Automated tests

Run the backend API and catalogue test suite from this directory:

```bash
python -m unittest discover -s tests -v
```

The tests use a temporary SQLite database and an ephemeral local HTTP port; they do not modify your normal AutoMod database.


## 3D Vehicle Studio

The front end now uses Google's open-source `<model-viewer>` web component to display real GLB/GLTF assets with orbit, zoom, pan and fullscreen controls. The demo coupe is a generic CC0 asset from 3DAssets.dev (not a BMW/Mercedes/Ferrari-branded model). The page includes links to independent free model libraries and accepts local `.glb` / `.gltf` uploads.

### 3D customization notes
- Body paint, metallic and roughness are applied to compatible model materials.
- Wheel colour and glass tint are applied when the imported model has separately named wheel/glass materials.
- Swapping bumpers, spoilers, brakes, seats, exhausts and other physical geometry requires those parts to exist as separate meshes in the imported model. The interface reports when a compatible material is not found; it does not pretend to perform a geometry swap.
- Branded manufacturer models are not bundled because their redistribution rights vary. Import a model you have permission to use.
- The demo GLB and model-viewer runtime are loaded from their public hosts, so the demo requires an internet connection. Imported local GLB files are read locally in your browser.

Credits: Grand touring coupe by 3DAssets.dev, CC0 1.0 Universal. Asset page: https://3dassets.dev/assets/car-park-and-road-vehicle-fleet-coupe-ea7addee

## Local vehicle catalogue

The project bundles `static/cars.json` with 738 searchable catalogue entries covering 31 manufacturers and model-year entries for 2024–2026. Search runs entirely in the browser against this local JSON file; no car catalogue API is called. Eight original generic body-style GLB preview meshes are bundled in `static/assets/cars/`.

**Accuracy/licensing note:** catalogue names identify real vehicles, but the bundled GLB files are generic body-style preview templates, not exact replicas of the named vehicles. They are original procedural meshes and are included as project assets. To show an exact real-world vehicle, add a properly licensed model-specific GLB and update that catalogue entry's `model_file`. Accurate bumper, wheel, spoiler, light, mirror and interior swaps also require separate named meshes in that model. The model-viewer runtime is currently loaded from its Google-hosted CDN; the catalogue data and GLB files themselves are local. This CDN dependency must be vendored separately for a fully air-gapped deployment.
