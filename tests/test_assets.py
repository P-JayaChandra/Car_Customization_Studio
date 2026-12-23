"""Asset integrity tests for bundled 3D GLB car models."""
import json
import struct
import unittest
from pathlib import Path

PROJECT = Path(__file__).resolve().parents[1]
STATIC = PROJECT / "static"
CARS_DIR = STATIC / "assets" / "cars"


class CarAssetTests(unittest.TestCase):
    def test_all_catalogue_model_files_exist_and_are_valid_glb(self):
        cars = json.loads((STATIC / "cars.json").read_text(encoding="utf-8"))
        model_paths = sorted({c["model_file"] for c in cars if c.get("model_file")})
        self.assertTrue(model_paths)

        for rel_path in model_paths:
            with self.subTest(model=rel_path):
                file_path = STATIC / rel_path.lstrip("/")
                self.assertTrue(file_path.is_file(), f"Missing GLB: {file_path}")
                raw = file_path.read_bytes()
                self.assertGreater(len(raw), 50_000, f"Unexpectedly small/boxy GLB: {rel_path}")
                magic, version, length = struct.unpack_from("<4sII", raw, 0)
                self.assertEqual(magic, b"glTF")
                self.assertEqual(version, 2)
                self.assertEqual(length, len(raw))

                json_len, json_type = struct.unpack_from("<II", raw, 12)
                self.assertEqual(json_type, 0x4E4F534A)
                gltf = json.loads(raw[20 : 20 + json_len].decode("utf-8"))
                materials = [m.get("name", "") for m in gltf.get("materials", [])]
                self.assertTrue(materials, f"GLB has no materials: {rel_path}")
                self.assertTrue(
                    any("paint" in name.lower() or "body_color" in name.lower() for name in materials),
                    f"No editable paint/body material found in {rel_path}: {materials}",
                )

    def test_credits_file_exists_for_bundled_models(self):
        credits_path = CARS_DIR / "CREDITS.md"
        self.assertTrue(credits_path.is_file())
        content = credits_path.read_text(encoding="utf-8")
        for glb in sorted(CARS_DIR.glob("*.glb")):
            with self.subTest(glb=glb.name):
                self.assertIn(glb.name, content)


if __name__ == "__main__":
    unittest.main()
