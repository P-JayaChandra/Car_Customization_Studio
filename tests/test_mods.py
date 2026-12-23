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
    def test_ui_exposes_exterior_and_interior_modes(self):
        html = (STATIC / "index.html").read_text(encoding="utf-8")
        for token in (
            'id="modeSwitch"',
            'data-mode="exterior"',
            'data-mode="interior"',
            'data-mode="leds"',
            'id="zoneStatus"',
            'id="rotateToggle"',
            'id="interiorCam"',
            'id="xrayToggle"',
            'id="placementBanner"',
        ):
            with self.subTest(token=token):
                self.assertIn(token, html)

        js = (STATIC / "app.js").read_text(encoding="utf-8")
        for fn in (
            "applyBody",
            "applyTrim",
            "applyWheels",
            "applyGlass",
            "applyLights",
            "applySeats",
            "applyCabin",
            "applyCarpet",
            "applyCarbon",
            "focusCockpit",
            "focusInteriorPart",
            "setXrayGlass",
            "pulseMaterials",
            "renderLedHotspots",
            "addLed",
            "addLedKit",
            "setPlacementMode",
        ):
            with self.subTest(fn=fn):
                self.assertIn(f"function {fn}", js)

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
