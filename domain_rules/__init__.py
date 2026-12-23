"""AutoMod domain rule package."""
from pathlib import Path
RULE_MODULES = tuple(sorted(p.stem for p in Path(__file__).parent.glob("*.py") if p.name != "__init__.py"))
