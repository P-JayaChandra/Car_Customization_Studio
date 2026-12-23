"""Automated API and catalogue tests for AutoMod.

Run from the project directory with:
    python -m unittest discover -s tests -v
"""
import json
import tempfile
import threading
import unittest
from http.server import ThreadingHTTPServer
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError
import sys

PROJECT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT))
import app as automod


class AutoModApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp_dir = tempfile.TemporaryDirectory()
        automod.DB = Path(cls.temp_dir.name) / "test-automod.sqlite3"
        automod.db().close()
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), automod.Handler)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.base_url = "http://127.0.0.1:%s" % cls.server.server_port

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join(timeout=2)
        cls.temp_dir.cleanup()

    def request_json(self, path, method="GET", payload=None):
        data = None if payload is None else json.dumps(payload).encode("utf-8")
        request = Request(
            self.base_url + path,
            data=data,
            method=method,
            headers={"Content-Type": "application/json"},
        )
        try:
            with urlopen(request, timeout=3) as response:
                return response.status, json.loads(response.read().decode("utf-8"))
        except HTTPError as error:
            return error.code, json.loads(error.read().decode("utf-8"))

    def test_car_catalogue_contains_supported_categories(self):
        status, result = self.request_json("/api/cars")
        self.assertEqual(status, 200)
        self.assertGreaterEqual(len(result["cars"]), 8)
        categories = {car["category"] for car in result["cars"]}
        self.assertTrue({"Sports", "SUV", "Electric"}.issubset(categories))

    def test_customization_catalogue_contains_major_parts(self):
        status, result = self.request_json("/api/cars")
        self.assertEqual(status, 200)
        for part in ("paint", "wheels", "tyres", "bumpers", "lights",
                     "spoilers", "mirrors", "brakes", "seats", "engine",
                     "exhaust", "suspension", "interior"):
            with self.subTest(part=part):
                self.assertIn(part, result["options"])
                self.assertTrue(result["options"][part])

    def test_build_lifecycle_create_list_and_delete(self):
        status, created = self.request_json(
            "/api/builds", "POST",
            {"name": "Unit test build", "car_id": "coupe",
             "config": {"paint": "red", "wheels": "mesh"}},
        )
        self.assertEqual(status, 201)
        self.assertTrue(created["id"])

        status, builds = self.request_json("/api/builds")
        self.assertEqual(status, 200)
        saved = next(item for item in builds if item["id"] == created["id"])
        self.assertEqual(saved["name"], "Unit test build")
        self.assertEqual(saved["car_id"], "coupe")
        self.assertEqual(json.loads(saved["config"]), {"paint": "red", "wheels": "mesh"})

        status, result = self.request_json("/api/builds/" + created["id"], "DELETE")
        self.assertEqual(status, 200)
        self.assertTrue(result["deleted"])
        _, remaining = self.request_json("/api/builds")
        self.assertFalse(any(item["id"] == created["id"] for item in remaining))

    def test_unknown_car_is_rejected(self):
        status, result = self.request_json(
            "/api/builds", "POST",
            {"name": "Invalid build", "car_id": "not-a-car", "config": {}},
        )
        self.assertEqual(status, 400)
        self.assertEqual(result["error"], "Unknown car")

    def test_unknown_api_route_returns_not_found(self):
        status, result = self.request_json("/api/not-a-route", "POST", {})
        self.assertEqual(status, 404)
        self.assertEqual(result["error"], "Not found")


if __name__ == "__main__":
    unittest.main()
