#!/usr/bin/env python3
"""Validate the unpacked Chromium extension before packaging."""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
manifest_path = ROOT / "manifest.json"
errors = []

def require_file(relative, label):
    path = ROOT / relative
    if not path.is_file():
        errors.append(f"{label} is missing: {relative}")

try:
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
except Exception as exc:
    print(f"Invalid manifest.json: {exc}", file=sys.stderr)
    raise SystemExit(1)

if manifest.get("manifest_version") != 3:
    errors.append("manifest_version must be 3")
if not manifest.get("name"):
    errors.append("manifest name is required")
if not manifest.get("version") or not re.fullmatch(r"\d+\.\d+\.\d+(?:\.\d+)?", manifest["version"]):
    errors.append("version must be a dotted numeric version")
if len(manifest.get("description", "")) > 132:
    errors.append("manifest description must be 132 characters or fewer")

for size, path in manifest.get("icons", {}).items():
    require_file(path, f"{size}px icon")
action = manifest.get("action", {})
if action.get("default_popup"):
    require_file(action["default_popup"], "Action popup")
for path in action.get("default_icon", {}).values():
    require_file(path, "Action icon")
options = manifest.get("options_ui", {}).get("page")
if options:
    require_file(options, "Options page")
background = manifest.get("background", {}).get("service_worker")
if background:
    require_file(background, "Service worker")
for script in manifest.get("content_scripts", []):
    for path in script.get("js", []):
        require_file(path, "Content script")
    for path in script.get("css", []):
        require_file(path, "Content stylesheet")

require_file("js/clickbait.js", "Clickbait detector")
require_file("js/scoring.js", "Scoring engine")
require_file("js/adblock-data.js", "Adblock data")
require_file("js/adblock-main.js", "Adblock main-world script")
require_file("js/adblock.js", "Adblock isolated controller")
require_file("rules/ads.json", "Declarative Net Request ad ruleset")

allowed_permissions = {"storage", "declarativeNetRequest"}
unexpected = set(manifest.get("permissions", [])) - allowed_permissions
if unexpected:
    errors.append(f"Review unexpected permissions: {', '.join(sorted(unexpected))}")

dnr = manifest.get("declarative_net_request", {})
rule_resources = dnr.get("rule_resources", [])
if not rule_resources:
    errors.append("declarative_net_request.rule_resources must declare at least one ruleset")
for resource in rule_resources:
    rel_path = resource.get("path", "")
    require_file(rel_path, f"DNR ruleset ({resource.get('id', 'unknown')})")
    ruleset_file = ROOT / rel_path
    if ruleset_file.is_file():
        try:
            rules = json.loads(ruleset_file.read_text(encoding="utf-8"))
        except Exception as exc:
            errors.append(f"Invalid JSON in {rel_path}: {exc}")
            continue
        if not isinstance(rules, list):
            errors.append(f"{rel_path} must be a JSON array")
            continue
        if len(rules) > 30000:
            errors.append(f"{rel_path} exceeds Chrome's 30,000 static rule limit ({len(rules)})")
        seen_ids = set()
        allowed_rule_keys = {"id", "priority", "action", "condition"}
        allowed_actions = {"block", "allow", "redirect", "modifyHeaders", "upgradeScheme", "allowAllRequests"}
        for idx, rule in enumerate(rules):
            if not isinstance(rule, dict):
                errors.append(f"{rel_path}[{idx}] must be an object")
                continue
            extra_keys = set(rule.keys()) - allowed_rule_keys
            if extra_keys:
                errors.append(f"{rel_path}[{idx}] has unsupported DNR keys: {', '.join(sorted(extra_keys))}")
            rid = rule.get("id")
            if not isinstance(rid, int) or isinstance(rid, bool) or rid < 1:
                errors.append(f"{rel_path}[{idx}] id must be a positive integer")
            elif rid in seen_ids:
                errors.append(f"{rel_path} has duplicate rule id: {rid}")
            else:
                seen_ids.add(rid)
            action = rule.get("action")
            if not isinstance(action, dict) or action.get("type") not in allowed_actions:
                errors.append(f"{rel_path}[{idx}] invalid action.type")
            cond = rule.get("condition")
            if not isinstance(cond, dict) or (not cond.get("urlFilter") and not cond.get("regexFilter")):
                errors.append(f"{rel_path}[{idx}] condition must specify urlFilter or regexFilter")

if errors:
    print("Extension validation FAILED:")
    for error in errors:
        print(f" - {error}")
    raise SystemExit(1)

print(f"Extension validation passed (Manifest V{manifest['manifest_version']}, version {manifest['version']}).")
