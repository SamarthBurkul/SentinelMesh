"""Attacker profiling helpers for honeypot interactions."""

from .honeypot_manager import get_profiles


def list_attacker_profiles() -> list[dict]:
    return get_profiles()
