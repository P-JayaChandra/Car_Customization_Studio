"""Automated tests for the AutoMod profile module and API endpoints."""
import json
import sys
import tempfile
import threading
import unittest
from http.server import ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

PROJECT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT))
import app as automod
import profile as profile_store


class ProfileValidationTests(unittest.TestCase):
    def test_valid_payload_normalizes_handle_and_accent(self):
        cleaned = profile_store.validate_profile_payload({
            "display_name": "  Jaya Chandra  ",
            "handle": "jayachandra",
            "location": "Hyderabad",
            "bio": "Track builds and EV swaps.",
            "preferred_units": "IMPERIAL",
            "favorite_category": "Sports",
            "accent_color": "#ABCDEF",
        })
        self.assertEqual(cleaned["display_name"], "Jaya Chandra")
        self.assertEqual(cleaned["handle"], "@jayachandra")
        self.assertEqual(cleaned["preferred_units"], "imperial")
        self.assertEqual(cleaned["accent_color"], "#abcdef")

    def test_invalid_payloads_raise_value_error(self):
        bad_cases = [
            "not-a-dict",
            {"display_name": "   "},
            {"display_name": "x" * 61},
            {"handle": "@bad handle!"},
            {"preferred_units": "knots"},
            {"favorite_category": "Spaceship"},
            {"accent_color": "lime"},
            {"bio": "b" * 281},
        ]
        for payload in bad_cases:
            with self.subTest(payload=payload):
                with self.assertRaises(ValueError):
                    profile_store.validate_profile_payload(payload)


class ProfileApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp_dir = tempfile.TemporaryDirectory()
        automod.DB = Path(cls.temp_dir.name) / "test-profile.sqlite3"
        automod.db().close()
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), automod.Handler)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.base_url = f"http://127.0.0.1:{cls.server.server_port}"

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

    def test_profile_lifecycle_get_update_stats_and_reset(self):
        status, initial = self.request_json("/api/profile")
        self.assertEqual(status, 200)
        self.assertEqual(initial["display_name"], "Driver")
        self.assertEqual(initial["stats"]["saved_builds_count"], 0)
        self.assertIsNone(initial["stats"]["favorite_car_id"])

        status, updated = self.request_json(
            "/api/profile",
            "PUT",
            {
                "display_name": "Alex Rivera",
                "handle": "alex.r",
                "location": "Austin, TX",
                "bio": "Weekend autocross enthusiast.",
                "preferred_units": "imperial",
                "favorite_category": "Supercar",
                "accent_color": "#58a6ff",
            },
        )
        self.assertEqual(status, 200)
        self.assertEqual(updated["display_name"], "Alex Rivera")
        self.assertEqual(updated["handle"], "@alex.r")
        self.assertEqual(updated["preferred_units"], "imperial")
        self.assertEqual(updated["accent_color"], "#58a6ff")

        status, fetched = self.request_json("/api/profile")
        self.assertEqual(status, 200)
        self.assertEqual(fetched["display_name"], "Alex Rivera")
        self.assertEqual(fetched["favorite_category"], "Supercar")

        status, created = self.request_json(
            "/api/builds", "POST",
            {"name": "Track spec", "car_id": "coupe", "config": {}},
        )
        self.assertEqual(status, 201)
        status, with_stats = self.request_json("/api/profile")
        self.assertEqual(status, 200)
        self.assertEqual(with_stats["stats"]["saved_builds_count"], 1)
        self.assertEqual(with_stats["stats"]["favorite_car_id"], "coupe")

        self.request_json("/api/builds/" + created["id"], "DELETE")

        status, reset = self.request_json("/api/profile", "DELETE")
        self.assertEqual(status, 200)
        self.assertEqual(reset["display_name"], "Driver")
        self.assertEqual(reset["handle"], "@driver")
        self.assertEqual(reset["accent_color"], "#d8f36a")

    def test_invalid_profile_update_returns_400(self):
        status, error = self.request_json(
            "/api/profile", "PUT",
            {"display_name": "Test", "accent_color": "not-hex"},
        )
        self.assertEqual(status, 400)
        self.assertIn("hex", error["error"].lower())

    def test_unknown_put_and_delete_routes_return_404(self):
        status, _ = self.request_json("/api/unknown", "PUT", {})
        self.assertEqual(status, 404)
        status, _ = self.request_json("/api/unknown", "DELETE")
        self.assertEqual(status, 404)


if __name__ == "__main__":
    unittest.main()
