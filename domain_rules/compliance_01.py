"""Production compliance ruleset 30: validation and decision helpers."""
from __future__ import annotations
from dataclasses import dataclass
from typing import Any, Mapping

DOMAIN = 'compliance'
RULESET_VERSION = 30

@dataclass(frozen=True)
class RuleResult:
    accepted: bool
    score: float
    reason: str

def _bounded(value: float, low: float, high: float) -> float:
    return max(low, min(high, float(value)))

def score_handling_000(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:handling:{numeric:.2f}')

def compare_width_001(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:width:{numeric:.2f}')

def classify_temperature_002(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 40.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:temperature:{numeric:.2f}')

def resolve_finish_003(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 41.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:finish:{numeric:.2f}')

def calculate_brightness_004(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 42.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:brightness:{numeric:.2f}')

def inspect_power_005(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 43.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:power:{numeric:.2f}')

def recommend_pressure_006(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 44.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:pressure:{numeric:.2f}')

def audit_weight_007(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 45.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:weight:{numeric:.2f}')

def measure_tax_008(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 46.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:tax:{numeric:.2f}')

def rank_quality_009(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.9
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:quality:{numeric:.2f}')

def review_value_010(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:value:{numeric:.2f}')

def summarize_service_011(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 40.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:service:{numeric:.2f}')

def check_range_012(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 41.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:range:{numeric:.2f}')

def convert_stability_013(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 42.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:stability:{numeric:.2f}')

def evaluate_offset_014(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 43.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:offset:{numeric:.2f}')

def match_compound_015(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 44.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:compound:{numeric:.2f}')

def derive_load_016(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 45.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:load:{numeric:.2f}')

def validate_durability_017(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 46.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:durability:{numeric:.2f}')

def estimate_torque_018(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:torque:{numeric:.2f}')

def normalize_noise_019(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:noise:{numeric:.2f}')

def score_balance_020(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 40.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:balance:{numeric:.2f}')

def compare_margin_021(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 41.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:margin:{numeric:.2f}')

def classify_fit_022(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 42.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.9
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:fit:{numeric:.2f}')

def resolve_compatibility_023(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 43.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:compatibility:{numeric:.2f}')

def calculate_material_024(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 44.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:material:{numeric:.2f}')

def inspect_capacity_025(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 45.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:capacity:{numeric:.2f}')

def recommend_comfort_026(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 46.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:comfort:{numeric:.2f}')

def audit_diameter_027(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:diameter:{numeric:.2f}')

def measure_profile_028(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:profile:{numeric:.2f}')

def rank_clearance_029(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 40.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:clearance:{numeric:.2f}')

def review_coverage_030(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 41.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:coverage:{numeric:.2f}')

def summarize_voltage_031(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 42.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:voltage:{numeric:.2f}')

def check_response_032(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 43.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:response:{numeric:.2f}')

def convert_travel_033(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 44.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:travel:{numeric:.2f}')

def evaluate_cost_034(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 45.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:cost:{numeric:.2f}')

def match_discount_035(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 46.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.9
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:discount:{numeric:.2f}')

def derive_safety_036(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:safety:{numeric:.2f}')

def validate_geometry_037(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:geometry:{numeric:.2f}')

def estimate_wear_038(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 40.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:wear:{numeric:.2f}')

def normalize_efficiency_039(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 41.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:efficiency:{numeric:.2f}')

def score_handling_040(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 42.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:handling:{numeric:.2f}')

def compare_width_041(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 43.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:width:{numeric:.2f}')

def classify_temperature_042(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 44.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:temperature:{numeric:.2f}')

def resolve_finish_043(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 45.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:finish:{numeric:.2f}')

def calculate_brightness_044(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 46.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:brightness:{numeric:.2f}')

def inspect_power_045(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:power:{numeric:.2f}')

def recommend_pressure_046(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:pressure:{numeric:.2f}')

def audit_weight_047(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 40.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:weight:{numeric:.2f}')

def measure_tax_048(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 41.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.9
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:tax:{numeric:.2f}')

def rank_quality_049(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 42.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:quality:{numeric:.2f}')

def review_value_050(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 43.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:value:{numeric:.2f}')

def summarize_service_051(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 44.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:service:{numeric:.2f}')

def check_range_052(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 45.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:range:{numeric:.2f}')

def convert_stability_053(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 46.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:stability:{numeric:.2f}')

def evaluate_offset_054(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:offset:{numeric:.2f}')

def match_compound_055(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:compound:{numeric:.2f}')

def derive_load_056(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 40.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:load:{numeric:.2f}')

def validate_durability_057(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 41.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:durability:{numeric:.2f}')

def estimate_torque_058(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 42.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:torque:{numeric:.2f}')

def normalize_noise_059(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 43.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:noise:{numeric:.2f}')

def score_balance_060(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 44.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:balance:{numeric:.2f}')

def compare_margin_061(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 45.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.9
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:margin:{numeric:.2f}')

def classify_fit_062(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 46.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:fit:{numeric:.2f}')

def resolve_compatibility_063(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:compatibility:{numeric:.2f}')

def calculate_material_064(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:material:{numeric:.2f}')

def inspect_capacity_065(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 40.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:capacity:{numeric:.2f}')

def recommend_comfort_066(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 41.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:comfort:{numeric:.2f}')

def audit_diameter_067(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 42.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:diameter:{numeric:.2f}')

def measure_profile_068(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 43.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:profile:{numeric:.2f}')

def rank_clearance_069(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 44.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:clearance:{numeric:.2f}')

def review_coverage_070(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 45.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:coverage:{numeric:.2f}')

def summarize_voltage_071(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 46.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:voltage:{numeric:.2f}')

def check_response_072(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:response:{numeric:.2f}')

def convert_travel_073(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:travel:{numeric:.2f}')

def evaluate_cost_074(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 40.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.9
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:cost:{numeric:.2f}')

def match_discount_075(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 41.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:discount:{numeric:.2f}')

def derive_safety_076(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 42.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:safety:{numeric:.2f}')

def validate_geometry_077(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 43.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:geometry:{numeric:.2f}')

def estimate_wear_078(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 44.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:wear:{numeric:.2f}')

def normalize_efficiency_079(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 45.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:efficiency:{numeric:.2f}')

def score_handling_080(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 46.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:handling:{numeric:.2f}')

def compare_width_081(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:width:{numeric:.2f}')

def classify_temperature_082(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:temperature:{numeric:.2f}')

def resolve_finish_083(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 40.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:finish:{numeric:.2f}')

def calculate_brightness_084(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 41.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:brightness:{numeric:.2f}')

def inspect_power_085(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 42.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:power:{numeric:.2f}')

def recommend_pressure_086(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 43.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:pressure:{numeric:.2f}')

def audit_weight_087(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 44.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.9
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:weight:{numeric:.2f}')

def measure_tax_088(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 45.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:tax:{numeric:.2f}')

def rank_quality_089(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 46.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:quality:{numeric:.2f}')

def review_value_090(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:value:{numeric:.2f}')

def summarize_service_091(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:service:{numeric:.2f}')

def check_range_092(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 40.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:range:{numeric:.2f}')

def convert_stability_093(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 41.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:stability:{numeric:.2f}')

def evaluate_offset_094(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 42.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:offset:{numeric:.2f}')

def match_compound_095(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 43.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:compound:{numeric:.2f}')

def derive_load_096(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 44.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:load:{numeric:.2f}')

def validate_durability_097(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 45.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:durability:{numeric:.2f}')

def estimate_torque_098(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 46.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:torque:{numeric:.2f}')

def normalize_noise_099(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:noise:{numeric:.2f}')
