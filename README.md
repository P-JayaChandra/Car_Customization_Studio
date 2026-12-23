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
- Local customization options split into **Exterior** (Paint, Trim/Chrome/Aero, Wheels/Tyres, Glass Tint & Opacity, Headlights/Taillights), **Interior** (Seats/Leather, Cabin/Dashboard, Carpet/Floor Mats, Carbon Fiber trim with auto Clear Glass, per-part camera focus, and material highlight pulse), and **LED Studio** (click any spot on the 3D car via surface picking or apply Underglow/Cabin Ambient/Grille Bar/Wheel Well kits with custom color, style, size, brightness, and animated effects — Pulse, Breathe, Rainbow, Strobe).
- Canvas vehicle preview with pointer-based rotation.
- Build estimate and engine power estimate.
- SQLite garage: save, list and delete configurations.
- Local driver profile: display name, handle, location, bio, preferred units, favorite category, studio accent color and garage statistics.
- Theme Studio customizer: 5 presets (including a light Pearl Showroom mode), custom CSS color tokens, corner radius, typography, panel density, 3D exposure/shadow sliders, auto-rotate and reduced motion toggles, JSON export, and `localStorage` persistence.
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


## 3D Vehicle Studio (Two-Page, 100% Offline Three.js)

AutoMod uses a dedicated two-page showroom flow:
- **`/` (`static/index.html` + `static/home.js`)**: Vehicle Showroom & Catalogue — browse featured real 3D models, search/filter 740 local entries, manage Driver Profile, and view/delete/reopen saved Garage builds.
- **`/studio.html?car=<id>` (`static/studio.html` + `static/app.js` + `static/studio.js`)**: Full-screen 3D Customization Studio powered by locally vendored **Three.js r170** with `EffectComposer` + `UnrealBloomPass`, `OrbitControls`, `RoomEnvironment` PBR reflections, and local **DRACO** and **KTX2/Basis** decoders.

**Offline runtime note:** the intended studio runtime is locally vendored. Verify the asset-loading paths in the current source before relying on a fully offline deployment; the legacy `<model-viewer>` path described below still references Google's CDN.

- **Flagship openable model (`concept.glb`)**: Khronos Car Concept (CC BY 4.0) with hinge-animated driver/passenger doors, hood revealing the engine bay, rear hatch/trunk, removable/sliding roof panel, full interior (steering wheel, dashboard, seats, pedals, door cards), and separated optical lights/brakes.
- **Realistic Lighting System (`LIGHTS`)**: LED headlight housings, DRL blades, volumetric translucent beam cones + real `SpotLight` ground projection, fog lights, tail/brake light bars, reverse lights, blinking amber turn indicators/hazards, and interior ambient strip lighting.
- **First-Person Interior View (`INTERIOR`)**: Smooth camera transition straight into the driver's seat, plus passenger, dashboard, and exit views, with upholstery, cabin/dash, carbon trim, carpet, and ambient LED controls.
- **Openable Components (`OPEN`)**: Realistic hinge rotation animations controlled via buttons or direct clicking on the 3D doors, hood, rear hatch, and roof panel.
- **Aftermarket 3D Aero Parts (`EXTERIOR`)**: Real added 3D carbon front splitter (street/track with struts), side skirts, rear wing (ducktail/GT/high-mount), widebody fender flares, dual/quad titanium exhaust tips, wheel size scaling, ride height suspension slider, and Gloss/Metallic/Satin/Matte/Mirror Chrome finishes.
- **LED Studio (`LEDS`)**: Raycast click-anywhere 3D LED attachment + Quick Kits (Underglow, Cabin Ambient, Grille Bar, Wheel Wells) with real `PointLight` illumination on the first 4 active emitters and animated effects (`solid`, `pulse`, `breathe`, `rainbow`, `strobe`).
- **Camera Bar & History**: One-click `3/4`, `FRONT`, `REAR`, `LEFT`, `RIGHT`, `TOP`, `DRIVER SEAT`, and `ENGINE BAY` presets, plus `UNDO` / `REDO` (`Ctrl+Z` / `Ctrl+Y`), installed parts summary, local `.glb`/`.gltf` import, and SQLite garage persistence.

See [`static/assets/cars/CREDITS.md`](static/assets/cars/CREDITS.md) for all model credits and licenses. Note that only models whose GLB geometry actually contains separate door/hood/engine/interior meshes support those specific features; AutoMod reports each model's capabilities honestly and never fakes missing geometry.

## Local vehicle catalogue

The project bundles `static/cars.json` with 738 searchable catalogue entries covering 31 manufacturers and model-year entries for 2024–2026. Search runs entirely in the browser against this local JSON file; no car catalogue API is called. Eight high-detail, Draco-compressed GLB vehicle models with separated PBR materials (`paint`, `glass`, `wheels`, `lights`, `trim`) are bundled in `static/assets/cars/` (Porsche 911 Carrera 4S, Ferrari 458 Italia, Oldsmobile Cutlass Supreme '71, and concept vehicles from `drcollect/collect-cars`). See [`static/assets/cars/CREDITS.md`](static/assets/cars/CREDITS.md) for full creator attributions and CC BY / CC BY-SA 4.0 licenses.

**Accuracy/licensing note:** catalogue names identify real vehicles, while each body-style category maps to one of the bundled licensed models above rather than 738 individual manufacturer-specific meshes. To show a different specific vehicle, add a properly licensed model-specific GLB and update that catalogue entry's `model_file`. The legacy `<model-viewer>` runtime and its Draco/KTX2 decoders are loaded from Google's CDN. This conflicts with the offline-runtime goal above; deployments using that legacy path require internet access for those assets. The dedicated Three.js studio page is documented separately and uses locally vendored runtime files.
