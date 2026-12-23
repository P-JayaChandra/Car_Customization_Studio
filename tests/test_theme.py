"""Automated checks for the AutoMod Theme Studio markup, styles, and scripts."""
import unittest
from pathlib import Path

PROJECT = Path(__file__).resolve().parents[1]
STATIC = PROJECT / "static"


class ThemeStudioTests(unittest.TestCase):
    def test_css_defines_core_theme_variables(self):
        css = (STATIC / "style.css").read_text(encoding="utf-8")
        for token in (
            "--bg:",
            "--panel:",
            "--surface:",
            "--line:",
            "--muted:",
            "--acid:",
            "--accent-ink:",
            "--white:",
            "--stage-glow:",
            "--radius:",
            "--font:",
            "--panel-pad:",
        ):
            with self.subTest(token=token):
                self.assertIn(token, css)

    def test_html_includes_theme_drawer_and_controls(self):
        html = (STATIC / "studio.html").read_text(encoding="utf-8")
        for element_id in (
            'id="openTheme"',
            'id="themeDrawer"',
            'id="themePresets"',
            'id="themeBg"',
            'id="themePanel"',
            'id="themeSurface"',
            'id="themeLine"',
            'id="themeAccent"',
            'id="themeText"',
            'id="themeMuted"',
            'id="themeStage"',
            'id="themeRadius"',
            'id="themeFont"',
            'id="themeDensity"',
            'id="themeExposure"',
            'id="themeShadow"',
            'id="themeAutoRotate"',
            'id="themeReducedMotion"',
            'id="exportThemeBtn"',
            'id="resetThemeBtn"',
        ):
            with self.subTest(element_id=element_id):
                self.assertIn(element_id, html)

    def test_js_includes_theme_presets_and_persistence(self):
        js = (STATIC / "app.js").read_text(encoding="utf-8")
        for snippet in ("THEME_PRESETS", "contrastInk", "applyTheme", "automod-theme", "initTheme"):
            with self.subTest(snippet=snippet):
                self.assertIn(snippet, js)


if __name__ == "__main__":
    unittest.main()
