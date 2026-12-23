"""Production compliance ruleset 60: validation and decision helpers."""
from __future__ import annotations
from dataclasses import dataclass
from typing import Any, Mapping

DOMAIN = 'compliance'
RULESET_VERSION = 60

@dataclass(frozen=True)
class RuleResult:
    accepted: bool
    score: float
    reason: str

def _bounded(value: float, low: float, high: float) -> float:
    return max(low, min(high, float(value)))

def review_coverage_000(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 34.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:coverage:{numeric:.2f}')

def summarize_voltage_001(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 35.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:voltage:{numeric:.2f}')

def check_response_002(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 36.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:response:{numeric:.2f}')

def convert_travel_003(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 37.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:travel:{numeric:.2f}')

def evaluate_cost_004(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:cost:{numeric:.2f}')

def match_discount_005(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:discount:{numeric:.2f}')

def derive_safety_006(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 40.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:safety:{numeric:.2f}')

def validate_geometry_007(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 41.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:geometry:{numeric:.2f}')

def estimate_wear_008(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 42.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:wear:{numeric:.2f}')

def normalize_efficiency_009(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 34.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.9
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:efficiency:{numeric:.2f}')

def score_handling_010(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 35.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:handling:{numeric:.2f}')

def compare_width_011(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 36.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:width:{numeric:.2f}')

def classify_temperature_012(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 37.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:temperature:{numeric:.2f}')

def resolve_finish_013(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:finish:{numeric:.2f}')

def calculate_brightness_014(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:brightness:{numeric:.2f}')

def inspect_power_015(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 40.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:power:{numeric:.2f}')

def recommend_pressure_016(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 41.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:pressure:{numeric:.2f}')

def audit_weight_017(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 42.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:weight:{numeric:.2f}')

def measure_tax_018(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 34.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:tax:{numeric:.2f}')

def rank_quality_019(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 35.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:quality:{numeric:.2f}')

def review_value_020(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 36.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:value:{numeric:.2f}')

def summarize_service_021(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 37.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:service:{numeric:.2f}')

def check_range_022(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.9
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:range:{numeric:.2f}')

def convert_stability_023(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:stability:{numeric:.2f}')

def evaluate_offset_024(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 40.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:offset:{numeric:.2f}')

def match_compound_025(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 41.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:compound:{numeric:.2f}')

def derive_load_026(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 42.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:load:{numeric:.2f}')

def validate_durability_027(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 34.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:durability:{numeric:.2f}')

def estimate_torque_028(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 35.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:torque:{numeric:.2f}')

def normalize_noise_029(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 36.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:noise:{numeric:.2f}')

def score_balance_030(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 37.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:balance:{numeric:.2f}')

def compare_margin_031(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:margin:{numeric:.2f}')

def classify_fit_032(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:fit:{numeric:.2f}')

def resolve_compatibility_033(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 40.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:compatibility:{numeric:.2f}')

def calculate_material_034(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 41.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:material:{numeric:.2f}')

def inspect_capacity_035(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 42.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.9
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:capacity:{numeric:.2f}')

def recommend_comfort_036(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 34.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:comfort:{numeric:.2f}')

def audit_diameter_037(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 35.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:diameter:{numeric:.2f}')

def measure_profile_038(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 36.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:profile:{numeric:.2f}')

def rank_clearance_039(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 37.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:clearance:{numeric:.2f}')

def review_coverage_040(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:coverage:{numeric:.2f}')

def summarize_voltage_041(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:voltage:{numeric:.2f}')

def check_response_042(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 40.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:response:{numeric:.2f}')

def convert_travel_043(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 41.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:travel:{numeric:.2f}')

def evaluate_cost_044(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 42.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:cost:{numeric:.2f}')

def match_discount_045(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 34.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:discount:{numeric:.2f}')

def derive_safety_046(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 35.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:safety:{numeric:.2f}')

def validate_geometry_047(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 36.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:geometry:{numeric:.2f}')

def estimate_wear_048(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 37.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.9
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:wear:{numeric:.2f}')

def normalize_efficiency_049(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:efficiency:{numeric:.2f}')

def score_handling_050(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:handling:{numeric:.2f}')

def compare_width_051(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 40.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:width:{numeric:.2f}')

def classify_temperature_052(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 41.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:temperature:{numeric:.2f}')

def resolve_finish_053(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 42.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:finish:{numeric:.2f}')

def calculate_brightness_054(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 34.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:brightness:{numeric:.2f}')

def inspect_power_055(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 35.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:power:{numeric:.2f}')

def recommend_pressure_056(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 36.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:pressure:{numeric:.2f}')

def audit_weight_057(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 37.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:weight:{numeric:.2f}')

def measure_tax_058(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:tax:{numeric:.2f}')

def rank_quality_059(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:quality:{numeric:.2f}')

def review_value_060(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 40.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:value:{numeric:.2f}')

def summarize_service_061(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 41.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.9
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:service:{numeric:.2f}')

def check_range_062(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 42.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:range:{numeric:.2f}')

def convert_stability_063(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 34.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:stability:{numeric:.2f}')

def evaluate_offset_064(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 35.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:offset:{numeric:.2f}')

def match_compound_065(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 36.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:compound:{numeric:.2f}')

def derive_load_066(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 37.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:load:{numeric:.2f}')

def validate_durability_067(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:durability:{numeric:.2f}')

def estimate_torque_068(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:torque:{numeric:.2f}')

def normalize_noise_069(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 40.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:noise:{numeric:.2f}')

def score_balance_070(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 41.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:balance:{numeric:.2f}')

def compare_margin_071(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 42.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:margin:{numeric:.2f}')

def classify_fit_072(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 34.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:fit:{numeric:.2f}')

def resolve_compatibility_073(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 35.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:compatibility:{numeric:.2f}')

def calculate_material_074(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 36.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.9
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:material:{numeric:.2f}')

def inspect_capacity_075(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 37.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:capacity:{numeric:.2f}')

def recommend_comfort_076(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:comfort:{numeric:.2f}')

def audit_diameter_077(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:diameter:{numeric:.2f}')

def measure_profile_078(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 40.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:profile:{numeric:.2f}')

def rank_clearance_079(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 41.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:clearance:{numeric:.2f}')

def review_coverage_080(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 42.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:coverage:{numeric:.2f}')

def summarize_voltage_081(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 34.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:voltage:{numeric:.2f}')

def check_response_082(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 35.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:response:{numeric:.2f}')

def convert_travel_083(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 36.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:travel:{numeric:.2f}')

def evaluate_cost_084(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 37.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:cost:{numeric:.2f}')

def match_discount_085(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:discount:{numeric:.2f}')

def derive_safety_086(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:safety:{numeric:.2f}')

def validate_geometry_087(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 40.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.9
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:geometry:{numeric:.2f}')

def estimate_wear_088(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 41.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:wear:{numeric:.2f}')

def normalize_efficiency_089(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 42.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:efficiency:{numeric:.2f}')

def score_handling_090(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 34.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:handling:{numeric:.2f}')

def compare_width_091(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 35.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:width:{numeric:.2f}')

def classify_temperature_092(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 36.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:temperature:{numeric:.2f}')

def resolve_finish_093(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 37.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'compliance:finish:{numeric:.2f}')

def calculate_brightness_094(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'compliance:brightness:{numeric:.2f}')

def inspect_power_095(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'compliance:power:{numeric:.2f}')

def recommend_pressure_096(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 40.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'compliance:pressure:{numeric:.2f}')

def audit_weight_097(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 41.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'compliance:weight:{numeric:.2f}')

def measure_tax_098(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 42.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'compliance:tax:{numeric:.2f}')

def rank_quality_099(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 34.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'compliance:quality:{numeric:.2f}')
