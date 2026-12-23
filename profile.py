"""Local driver profile storage and validation for AutoMod."""
from __future__ import annotations

import re
import sqlite3
from typing import Any, Mapping

DEFAULT_PROFILE_ID = "default"
VALID_UNITS = ("metric", "imperial")
VALID_CATEGORIES = (
    "",
    "Sports",
    "Supercar",
    "Sedan",
    "SUV",
    "Hatchback",
    "Pickup",
    "Electric",
    "Classic",
)
HEX_COLOR_RE = re.compile(r"^#[0-9a-fA-F]{6}$")

DEFAULT_PROFILE: dict[str, str] = {
    "id": DEFAULT_PROFILE_ID,
    "display_name": "Driver",
    "handle": "@driver",
    "location": "",
    "bio": "",
    "preferred_units": "metric",
    "favorite_category": "",
    "accent_color": "#d8f36a",
}


def ensure_profile_table(con: sqlite3.Connection) -> None:
    """Create the profiles table if it does not exist yet."""
    con.execute(
        """
        CREATE TABLE IF NOT EXISTS profiles (
            id TEXT PRIMARY KEY,
            display_name TEXT NOT NULL,
            handle TEXT NOT NULL,
            location TEXT NOT NULL,
            bio TEXT NOT NULL,
            preferred_units TEXT NOT NULL,
            favorite_category TEXT NOT NULL,
            accent_color TEXT NOT NULL,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """
    )


def validate_profile_payload(payload: Any) -> dict[str, str]:
    """Validate and normalize a profile update payload."""
    if not isinstance(payload, Mapping):
        raise ValueError("Profile payload must be a JSON object")

    display_name = str(payload.get("display_name", DEFAULT_PROFILE["display_name"])).strip()
    if not display_name:
        raise ValueError("Display name is required")
    if len(display_name) > 60:
        raise ValueError("Display name must be 60 characters or fewer")

    handle = str(payload.get("handle", DEFAULT_PROFILE["handle"])).strip()
    if handle and not handle.startswith("@"):
        handle = "@" + handle
    if len(handle) > 40:
        raise ValueError("Handle must be 40 characters or fewer")
    if handle and not re.match(r"^@[A-Za-z0-9._-]+$", handle):
        raise ValueError("Handle may only contain letters, numbers, dots, underscores, and hyphens")

    location = str(payload.get("location", "")).strip()
    if len(location) > 80:
        raise ValueError("Location must be 80 characters or fewer")

    bio = str(payload.get("bio", "")).strip()
    if len(bio) > 280:
        raise ValueError("Bio must be 280 characters or fewer")

    preferred_units = str(payload.get("preferred_units", DEFAULT_PROFILE["preferred_units"])).strip().lower()
    if preferred_units not in VALID_UNITS:
        raise ValueError("Preferred units must be 'metric' or 'imperial'")

    favorite_category = str(payload.get("favorite_category", "")).strip()
    if favorite_category not in VALID_CATEGORIES:
        raise ValueError("Unknown favorite category")

    accent_color = str(payload.get("accent_color", DEFAULT_PROFILE["accent_color"])).strip().lower()
    if not HEX_COLOR_RE.match(accent_color):
        raise ValueError("Accent color must be a 6-digit hex color (e.g. #d8f36a)")

    return {
        "display_name": display_name,
        "handle": handle or DEFAULT_PROFILE["handle"],
        "location": location,
        "bio": bio,
        "preferred_units": preferred_units,
        "favorite_category": favorite_category,
        "accent_color": accent_color,
    }


def _profile_stats(con: sqlite3.Connection) -> dict[str, Any]:
    row = con.execute("SELECT COUNT(*) AS cnt FROM builds").fetchone()
    saved_builds_count = int(row["cnt"]) if row else 0
    latest = con.execute(
        "SELECT car_id FROM builds GROUP BY car_id ORDER BY COUNT(*) DESC, MAX(created_at) DESC LIMIT 1"
    ).fetchone()
    return {
        "saved_builds_count": saved_builds_count,
        "favorite_car_id": latest["car_id"] if latest else None,
    }


def get_profile(con: sqlite3.Connection) -> dict[str, Any]:
    """Return the current local profile along with garage statistics."""
    ensure_profile_table(con)
    row = con.execute("SELECT * FROM profiles WHERE id = ?", (DEFAULT_PROFILE_ID,)).fetchone()
    if row is None:
        con.execute(
            """
            INSERT INTO profiles (
                id, display_name, handle, location, bio,
                preferred_units, favorite_category, accent_color
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                DEFAULT_PROFILE["id"],
                DEFAULT_PROFILE["display_name"],
                DEFAULT_PROFILE["handle"],
                DEFAULT_PROFILE["location"],
                DEFAULT_PROFILE["bio"],
                DEFAULT_PROFILE["preferred_units"],
                DEFAULT_PROFILE["favorite_category"],
                DEFAULT_PROFILE["accent_color"],
            ),
        )
        con.commit()
        row = con.execute("SELECT * FROM profiles WHERE id = ?", (DEFAULT_PROFILE_ID,)).fetchone()
    profile = dict(row)
    profile["stats"] = _profile_stats(con)
    return profile


def save_profile(con: sqlite3.Connection, payload: Any) -> dict[str, Any]:
    """Validate and persist updates to the local profile."""
    ensure_profile_table(con)
    cleaned = validate_profile_payload(payload)
    con.execute(
        """
        INSERT INTO profiles (
            id, display_name, handle, location, bio,
            preferred_units, favorite_category, accent_color, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(id) DO UPDATE SET
            display_name = excluded.display_name,
            handle = excluded.handle,
            location = excluded.location,
            bio = excluded.bio,
            preferred_units = excluded.preferred_units,
            favorite_category = excluded.favorite_category,
            accent_color = excluded.accent_color,
            updated_at = CURRENT_TIMESTAMP
        """,
        (
            DEFAULT_PROFILE_ID,
            cleaned["display_name"],
            cleaned["handle"],
            cleaned["location"],
            cleaned["bio"],
            cleaned["preferred_units"],
            cleaned["favorite_category"],
            cleaned["accent_color"],
        ),
    )
    con.commit()
    return get_profile(con)


def reset_profile(con: sqlite3.Connection) -> dict[str, Any]:
    """Reset the local profile back to default values."""
    ensure_profile_table(con)
    con.execute("DELETE FROM profiles WHERE id = ?", (DEFAULT_PROFILE_ID,))
    con.commit()
    return get_profile(con)
