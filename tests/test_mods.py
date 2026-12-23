"""Checks for Exterior and Interior modification controls and GLB material support."""
import json
import re
import struct
import unittest
from pathlib import Path

PROJECT = Path(__file__).resolve().parents[1]
STATIC = PROJECT / "static"


def glb_materials(path: Path) -> list[str]:
    raw = path.read_bytes()
    json_len = struct.unpack_from("<I", raw, 12)[0]
    gltf = json.loads(raw[20 : 20 + json_len].decode("utf-8"))
    return [m.get("name", "") for m in gltf.get("materials", [])]


class ExteriorInteriorModTests(unittest.TestCase):
    def test_index_is_showroom_and_studio_is_offline_threejs(self):
        home_html = (STATIC / "index.html").read_text(encoding="utf-8")
        self.assertIn('id="featuredGrid"', home_html)
        self.assertIn('id="catalogueGrid"', home_html)
        self.assertIn('src="/home.js"', home_html)
        self.assertIn("/studio.html?car=", home_html)

        studio_html = (STATIC / "studio.html").read_text(encoding="utf-8")
        self.assertNotIn("ajax.googleapis.com", studio_html)
        self.assertIn('type="importmap"', studio_html)
        self.assertIn("/vendor/three/build/three.module.min.js", studio_html)
        self.assertIn('src="/app.js', studio_html)
        self.assertIn('href="/"', studio_html)
        self.assertIn('id="doorsToggle"', studio_html)

    def test_hidden_overlays_cannot_block_viewport(self):
        css = (STATIC / "style.css").read_text(encoding="utf-8")
        self.assertIn("[hidden] { display: none !important; }", css)
        self.assertIn(".viewer-error[hidden] { display: none !important; }", css)

    def test_concept_orientation_and_hinge_directions_are_correct(self):
        studio_js = (STATIC / "studio.js").read_text(encoding="utf-8")
        # Must NOT double-rotate CarConcept.glb (BodyUnderside already bakes Z-up -> Y-up)
        self.assertNotIn("isConceptZUp", studio_js)
        # Verify outward door swings and upward hood/hatch lifts in BodyUnderside local space
        self.assertIn("new THREE.Euler(0, 0, -1.02)", studio_js)
        self.assertIn("new THREE.Euler(0, 0, 1.02)", studio_js)
        self.assertIn("new THREE.Euler(0.78, 0, 0)", studio_js)
        self.assertIn("new THREE.Euler(0.84, 0, 0)", studio_js)
        self.assertIn("box.max.y, box.max.z", studio_js)

    def test_paint_glare_is_controlled_and_lights_anchor_to_native_meshes(self):
        studio_js = (STATIC / "studio.js").read_text(encoding="utf-8")
        self.assertIn("function findOpticalBounds", studio_js)
        self.assertIn("const showSynthetic = !hasNativeLights;", studio_js)
        self.assertIn("scene.environmentIntensity = 0.38;", studio_js)
        self.assertIn("UnrealBloomPass(new THREE.Vector2(width, height), 0.36, 0.55, 1.02)", studio_js)

    def test_hinges_use_quaternion_rest_rotation_and_hdr_lights(self):
        studio_js = (STATIC / "studio.js").read_text(encoding="utf-8")
        self.assertIn("node.matrixAutoUpdate = true;", studio_js)
        self.assertIn("new THREE.Euler().setFromQuaternion(node.quaternion, 'XYZ')", studio_js)
        self.assertIn("item.node.updateMatrix();", studio_js)
        self.assertIn("matchMats(/brakepad|caliper|ferrari_yellow/i)", studio_js)

    def test_ui_exposes_all_studio_modes_and_controls(self):
        html = (STATIC / "studio.html").read_text(encoding="utf-8")
        for token in (
            'id="modeSwitch"',
            'data-mode="exterior"',
            'data-mode="interior"',
            'data-mode="lights"',
            'data-mode="open"',
            'data-mode="leds"',
            'id="cameraBar"',
            'id="undoBtn"',
            'id="redoBtn"',
            'id="zoneStatus"',
            'id="rotateToggle"',
            'id="interiorCam"',
            'id="xrayToggle"',
            'id="placementBanner"',
            'id="threeCanvasHost"',
        ):
            with self.subTest(token=token):
                self.assertIn(token, html)

        studio_js = (STATIC / "studio.js").read_text(encoding="utf-8")
        for fn in (
            "createAutoModStudio",
            "detectOpenables",
            "buildLightingRig",
            "syncLightingState",
            "applyAftermarketParts",
            "setCameraView",
            "rebuildCustomLeds",
            "UnrealBloomPass",
            "RoomEnvironment",
            "DRACOLoader",
            "KTX2Loader",
        ):
            with self.subTest(studio_token=fn):
                self.assertIn(fn, studio_js)

    def test_flagship_concept_has_openables_engine_and_interior(self):
        raw = (STATIC / "assets" / "cars" / "concept.glb").read_bytes()
        json_len = struct.unpack_from("<I", raw, 12)[0]
        gltf = json.loads(raw[20 : 20 + json_len].decode("utf-8"))
        nodes = {n.get("name", "") for n in gltf.get("nodes", [])}
        for req in (
            "BodyDoorLColor1",
            "BodyDoorRColor1",
            "BodyHood",
            "InteriorRearHatch",
            "BodyRoofPanel",
            "Engine",
            "InteriorSeatsColor1",
            "InteriorSteeringWheel01",
            "InteriorDashMid",
            "InteriorPedalAccel",
            "BodyHeadlights",
            "BodyTaillights",
            "BodyTurnsignalsRear",
        ):
            with self.subTest(node=req):
                self.assertIn(req, nodes)

    def test_supercar_supports_full_interior_material_editing(self):
        mats = glb_materials(STATIC / "assets" / "cars" / "supercar.glb")
        self.assertTrue(any(re.search(r"leather|seat", n, re.I) for n in mats))
        self.assertTrue(any(re.search(r"interior|dashboard|cabin", n, re.I) for n in mats))
        self.assertTrue(any(re.search(r"carpet|floormat", n, re.I) for n in mats))
        self.assertTrue(any(re.search(r"carbon", n, re.I) for n in mats))

    def test_all_bundled_models_have_multiple_exterior_material_groups(self):
        for glb in sorted((STATIC / "assets" / "cars").glob("*.glb")):
            with self.subTest(model=glb.name):
                mats = glb_materials(glb)
                groups = [
                    any(re.search(r"paint|body_color", n, re.I) for n in mats),
                    any(re.search(r"glass|window", n, re.I) for n in mats),
                    any(re.search(r"wheel|rim|alloy|disc|metal_gray|metal_brushed|silver", n, re.I) for n in mats),
                    any(re.search(r"light|lamp|projector|taillight", n, re.I) for n in mats),
                ]
                self.assertGreaterEqual(sum(groups), 3, f"Too few exterior groups in {glb.name}: {mats}")


if __name__ == "__main__":
    unittest.main()
