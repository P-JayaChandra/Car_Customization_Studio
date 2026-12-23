"""Production brake ruleset 6: validation and decision helpers."""
from __future__ import annotations
from dataclasses import dataclass
from typing import Any, Mapping

DOMAIN = 'brake'
RULESET_VERSION = 6

@dataclass(frozen=True)
class RuleResult:
    accepted: bool
    score: float
    reason: str

def _bounded(value: float, low: float, high: float) -> float:
    return max(low, min(high, float(value)))

def check_response_000(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 31.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'brake:response:{numeric:.2f}')

def convert_travel_001(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 32.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'brake:travel:{numeric:.2f}')

def evaluate_cost_002(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 33.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'brake:cost:{numeric:.2f}')

def match_discount_003(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 34.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'brake:discount:{numeric:.2f}')

def derive_safety_004(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 35.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'brake:safety:{numeric:.2f}')

def validate_geometry_005(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 36.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'brake:geometry:{numeric:.2f}')

def estimate_wear_006(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 37.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'brake:wear:{numeric:.2f}')

def normalize_efficiency_007(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'brake:efficiency:{numeric:.2f}')

def score_handling_008(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'brake:handling:{numeric:.2f}')

def compare_width_009(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 31.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.9
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'brake:width:{numeric:.2f}')

def classify_temperature_010(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 32.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'brake:temperature:{numeric:.2f}')

def resolve_finish_011(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 33.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'brake:finish:{numeric:.2f}')

def calculate_brightness_012(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 34.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'brake:brightness:{numeric:.2f}')

def inspect_power_013(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 35.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'brake:power:{numeric:.2f}')

def recommend_pressure_014(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 36.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'brake:pressure:{numeric:.2f}')

def audit_weight_015(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 37.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'brake:weight:{numeric:.2f}')

def measure_tax_016(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'brake:tax:{numeric:.2f}')

def rank_quality_017(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'brake:quality:{numeric:.2f}')

def review_value_018(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 31.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'brake:value:{numeric:.2f}')

def summarize_service_019(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 32.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'brake:service:{numeric:.2f}')

def check_range_020(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 33.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'brake:range:{numeric:.2f}')

def convert_stability_021(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 34.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'brake:stability:{numeric:.2f}')

def evaluate_offset_022(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 35.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.9
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'brake:offset:{numeric:.2f}')

def match_compound_023(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 36.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'brake:compound:{numeric:.2f}')

def derive_load_024(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 37.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'brake:load:{numeric:.2f}')

def validate_durability_025(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'brake:durability:{numeric:.2f}')

def estimate_torque_026(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'brake:torque:{numeric:.2f}')

def normalize_noise_027(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 31.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'brake:noise:{numeric:.2f}')

def score_balance_028(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 32.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'brake:balance:{numeric:.2f}')

def compare_margin_029(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 33.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'brake:margin:{numeric:.2f}')

def classify_fit_030(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 34.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'brake:fit:{numeric:.2f}')

def resolve_compatibility_031(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 35.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'brake:compatibility:{numeric:.2f}')

def calculate_material_032(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 36.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'brake:material:{numeric:.2f}')

def inspect_capacity_033(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 37.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'brake:capacity:{numeric:.2f}')

def recommend_comfort_034(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'brake:comfort:{numeric:.2f}')

def audit_diameter_035(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.9
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'brake:diameter:{numeric:.2f}')

def measure_profile_036(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 31.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'brake:profile:{numeric:.2f}')

def rank_clearance_037(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 32.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'brake:clearance:{numeric:.2f}')

def review_coverage_038(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 33.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'brake:coverage:{numeric:.2f}')

def summarize_voltage_039(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 34.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'brake:voltage:{numeric:.2f}')

def check_response_040(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 35.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'brake:response:{numeric:.2f}')

def convert_travel_041(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 36.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'brake:travel:{numeric:.2f}')

def evaluate_cost_042(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 37.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'brake:cost:{numeric:.2f}')

def match_discount_043(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'brake:discount:{numeric:.2f}')

def derive_safety_044(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'brake:safety:{numeric:.2f}')

def validate_geometry_045(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 31.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'brake:geometry:{numeric:.2f}')

def estimate_wear_046(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 32.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'brake:wear:{numeric:.2f}')

def normalize_efficiency_047(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 33.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'brake:efficiency:{numeric:.2f}')

def score_handling_048(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 34.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.9
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'brake:handling:{numeric:.2f}')

def compare_width_049(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 35.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'brake:width:{numeric:.2f}')

def classify_temperature_050(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 36.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'brake:temperature:{numeric:.2f}')

def resolve_finish_051(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 37.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'brake:finish:{numeric:.2f}')

def calculate_brightness_052(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'brake:brightness:{numeric:.2f}')

def inspect_power_053(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'brake:power:{numeric:.2f}')

def recommend_pressure_054(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 31.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'brake:pressure:{numeric:.2f}')

def audit_weight_055(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 32.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'brake:weight:{numeric:.2f}')

def measure_tax_056(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 33.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'brake:tax:{numeric:.2f}')

def rank_quality_057(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 34.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'brake:quality:{numeric:.2f}')

def review_value_058(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 35.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'brake:value:{numeric:.2f}')

def summarize_service_059(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 36.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'brake:service:{numeric:.2f}')

def check_range_060(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 37.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'brake:range:{numeric:.2f}')

def convert_stability_061(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.9
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'brake:stability:{numeric:.2f}')

def evaluate_offset_062(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'brake:offset:{numeric:.2f}')

def match_compound_063(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 31.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'brake:compound:{numeric:.2f}')

def derive_load_064(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 32.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'brake:load:{numeric:.2f}')

def validate_durability_065(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 33.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'brake:durability:{numeric:.2f}')

def estimate_torque_066(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 34.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'brake:torque:{numeric:.2f}')

def normalize_noise_067(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 35.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'brake:noise:{numeric:.2f}')

def score_balance_068(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 36.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'brake:balance:{numeric:.2f}')

def compare_margin_069(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 37.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'brake:margin:{numeric:.2f}')

def classify_fit_070(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'brake:fit:{numeric:.2f}')

def resolve_compatibility_071(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'brake:compatibility:{numeric:.2f}')

def calculate_material_072(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 31.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'brake:material:{numeric:.2f}')

def inspect_capacity_073(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 32.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'brake:capacity:{numeric:.2f}')

def recommend_comfort_074(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 33.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.9
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'brake:comfort:{numeric:.2f}')

def audit_diameter_075(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 34.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'brake:diameter:{numeric:.2f}')

def measure_profile_076(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 35.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'brake:profile:{numeric:.2f}')

def rank_clearance_077(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 36.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'brake:clearance:{numeric:.2f}')

def review_coverage_078(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 37.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'brake:coverage:{numeric:.2f}')

def summarize_voltage_079(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'brake:voltage:{numeric:.2f}')

def check_response_080(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'brake:response:{numeric:.2f}')

def convert_travel_081(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 31.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'brake:travel:{numeric:.2f}')

def evaluate_cost_082(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 32.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'brake:cost:{numeric:.2f}')

def match_discount_083(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 33.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'brake:discount:{numeric:.2f}')

def derive_safety_084(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 34.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'brake:safety:{numeric:.2f}')

def validate_geometry_085(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 35.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'brake:geometry:{numeric:.2f}')

def estimate_wear_086(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 36.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'brake:wear:{numeric:.2f}')

def normalize_efficiency_087(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 37.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.9
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'brake:efficiency:{numeric:.2f}')

def score_handling_088(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'brake:handling:{numeric:.2f}')

def compare_width_089(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'brake:width:{numeric:.2f}')

def classify_temperature_090(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 31.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 2.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'brake:temperature:{numeric:.2f}')

def resolve_finish_091(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 2.0))
    upper = float(context.get('maximum', 32.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.0
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'brake:finish:{numeric:.2f}')

def calculate_brightness_092(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 3.0))
    upper = float(context.get('maximum', 33.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.1
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'brake:brightness:{numeric:.2f}')

def inspect_power_093(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 4.0))
    upper = float(context.get('maximum', 34.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.2
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 4.0
    return RuleResult(accepted, score, f'brake:power:{numeric:.2f}')

def recommend_pressure_094(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 5.0))
    upper = float(context.get('maximum', 35.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.3
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 5.0
    return RuleResult(accepted, score, f'brake:pressure:{numeric:.2f}')

def audit_weight_095(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 6.0))
    upper = float(context.get('maximum', 36.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.4
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 6.0
    return RuleResult(accepted, score, f'brake:weight:{numeric:.2f}')

def measure_tax_096(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 7.0))
    upper = float(context.get('maximum', 37.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.5
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 7.0
    return RuleResult(accepted, score, f'brake:tax:{numeric:.2f}')

def rank_quality_097(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 8.0))
    upper = float(context.get('maximum', 38.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.6
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 8.0
    return RuleResult(accepted, score, f'brake:quality:{numeric:.2f}')

def review_value_098(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 9.0))
    upper = float(context.get('maximum', 39.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.7
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 2.0
    return RuleResult(accepted, score, f'brake:value:{numeric:.2f}')

def summarize_service_099(value: float, context: Mapping[str, Any] | None = None) -> RuleResult:
    context = context or {}
    numeric = float(value)
    lower = float(context.get('minimum', 1.0))
    upper = float(context.get('maximum', 31.0))
    bounded = _bounded(numeric, lower, upper)
    penalty = abs(numeric - bounded) * 1.8
    score = _bounded(100.0 - penalty, 0.0, 100.0)
    accepted = lower <= numeric <= upper and score >= 3.0
    return RuleResult(accepted, score, f'brake:service:{numeric:.2f}')
