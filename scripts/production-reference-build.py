#!/usr/bin/env python3
"""Build and inspect the bounded Atelier production reference."""
from __future__ import annotations

import hashlib
import importlib.metadata
import json
import os
import platform
import subprocess
import sys
from collections import Counter
from pathlib import Path
from typing import Any

from fontTools import __version__ as fonttools_version
from fontTools.ttLib import TTFont


ROOT = Path(__file__).resolve().parents[1]
PROJECT = ROOT / "docs" / "production-reference"
SOURCE = PROJECT / "source"
BUILD = PROJECT / "build"
QA = PROJECT / "qa"
STEM = "Atelier-Construction-Proof"


def run(command: list[str], *, allow_failure: bool = False) -> subprocess.CompletedProcess[str]:
    environment = {**os.environ, "SOURCE_DATE_EPOCH": "0"}
    result = subprocess.run(
        command, cwd=PROJECT, text=True, capture_output=True, env=environment
    )
    if result.returncode and not allow_failure:
        print(result.stdout, file=sys.stderr)
        print(result.stderr, file=sys.stderr)
        raise subprocess.CalledProcessError(result.returncode, command)
    return result


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    digest.update(path.read_bytes())
    return digest.hexdigest()


def names(font: TTFont) -> dict[str, list[str]]:
    wanted = {1: "family", 2: "subfamily", 4: "full", 5: "version", 6: "postscript"}
    result: dict[str, set[str]] = {label: set() for label in wanted.values()}
    for record in font["name"].names:
        label = wanted.get(record.nameID)
        if label:
            result[label].add(record.toUnicode())
    return {key: sorted(values) for key, values in result.items()}


def inspect_font(path: Path) -> dict[str, Any]:
    font = TTFont(path, checkChecksums=2, recalcTimestamp=False)
    cmap = font.getBestCmap() or {}
    glyph_bounds: dict[str, dict[str, int] | None] = {}
    if "glyf" in font:
        glyf = font["glyf"]
        for glyph_name in font.getGlyphOrder():
            glyph = glyf[glyph_name]
            glyph.recalcBounds(glyf)
            glyph_bounds[glyph_name] = (
                None
                if glyph.numberOfContours == 0
                else {key: int(getattr(glyph, key)) for key in ("xMin", "yMin", "xMax", "yMax")}
            )
    axes = []
    if "fvar" in font:
        axes = [
            {
                "tag": axis.axisTag,
                "minimum": axis.minValue,
                "default": axis.defaultValue,
                "maximum": axis.maxValue,
            }
            for axis in font["fvar"].axes
        ]
    os2 = font["OS/2"]
    hhea = font["hhea"]
    return {
        "path": str(path.relative_to(PROJECT)),
        "sha256": sha256(path),
        "bytes": path.stat().st_size,
        "sfntVersion": "OTTO" if font.sfntVersion == "OTTO" else "TrueType 0x00010000",
        "flavor": font.flavor,
        "tables": sorted(tag for tag in font.keys() if tag != "GlyphOrder"),
        "glyphOrder": font.getGlyphOrder(),
        "cmap": {f"U+{codepoint:04X}": glyph for codepoint, glyph in sorted(cmap.items())},
        "names": names(font),
        "unitsPerEm": font["head"].unitsPerEm,
        "globalBounds": {
            key: int(getattr(font["head"], key)) for key in ("xMin", "yMin", "xMax", "yMax")
        },
        "verticalMetrics": {
            "hheaAscender": hhea.ascent,
            "hheaDescender": hhea.descent,
            "typoAscender": os2.sTypoAscender,
            "typoDescender": os2.sTypoDescender,
            "winAscent": os2.usWinAscent,
            "winDescent": os2.usWinDescent,
        },
        "weightClass": os2.usWeightClass,
        "fsSelection": os2.fsSelection,
        "macStyle": font["head"].macStyle,
        "axes": axes,
        "glyphBounds": glyph_bounds,
    }


def fontbakery_counts(value: Any, counter: Counter[str]) -> None:
    if isinstance(value, dict):
        status = value.get("status")
        if isinstance(status, str) and status.upper() in {
            "PASS", "SKIP", "INFO", "WARN", "FAIL", "ERROR", "FATAL"
        }:
            counter[status.upper()] += 1
        for nested in value.values():
            fontbakery_counts(nested, counter)
    elif isinstance(value, list):
        for nested in value:
            fontbakery_counts(nested, counter)


def main() -> int:
    BUILD.mkdir(parents=True, exist_ok=True)
    QA.mkdir(parents=True, exist_ok=True)
    for old in BUILD.glob("*"):
        if old.is_file():
            old.unlink()

    regular_ufo = SOURCE / f"{STEM}-Regular.ufo"
    bold_ufo = SOURCE / f"{STEM}-Bold.ufo"
    designspace = SOURCE / f"{STEM}.designspace"
    commands = [
        ["fontmake", "-u", str(regular_ufo), "-o", "ttf", "--output-path", str(BUILD / f"{STEM}-Regular.ttf")],
        ["fontmake", "-u", str(bold_ufo), "-o", "ttf", "--output-path", str(BUILD / f"{STEM}-Bold.ttf")],
        ["fontmake", "-m", str(designspace), "-o", "variable", "--output-path", str(BUILD / f"{STEM}-VF.ttf")],
    ]
    for command in commands:
        run(command)

    for ttf in sorted(BUILD.glob("*.ttf")):
        font = TTFont(ttf, recalcTimestamp=False)
        font.flavor = "woff2"
        font.save(ttf.with_suffix(".woff2"), reorderTables=True)

    inspections = [inspect_font(path) for path in sorted(BUILD.iterdir()) if path.suffix in {".ttf", ".woff2"}]
    expected_cmap = {"U+0020", "U+006E", "U+006F"}
    checks = []
    for item in inspections:
        checks.extend(
            [
                {"artifact": item["path"], "check": "expected-cmap", "pass": expected_cmap.issubset(item["cmap"])},
                {"artifact": item["path"], "check": "required-core-tables", "pass": {"OS/2", "cmap", "glyf", "head", "hhea", "hmtx", "maxp", "name"}.issubset(item["tables"])},
                {"artifact": item["path"], "check": "true-type-outlines", "pass": item["sfntVersion"] == "TrueType 0x00010000"},
                {"artifact": item["path"], "check": "bounds-fit-win-metrics", "pass": item["globalBounds"]["yMax"] <= item["verticalMetrics"]["winAscent"] and -item["globalBounds"]["yMin"] <= item["verticalMetrics"]["winDescent"]},
            ]
        )
    report = {
        "schemaVersion": 1,
        "generatedWith": {
            "python": platform.python_version(),
            "fontTools": fonttools_version,
            "fontmake": importlib.metadata.version("fontmake"),
            "fontbakery": importlib.metadata.version("fontbakery"),
            "sourceDateEpoch": 0,
        },
        "commands": commands,
        "scope": "Discovery proof only: n, o, space and .notdef; not the announced French editorial repertoire.",
        "artifacts": inspections,
        "browserCompilerArtifact": inspect_font(QA / "browser-compile-output.otf"),
        "checks": checks,
    }
    (QA / "inspection.json").write_text(json.dumps(report, indent=4) + "\n", encoding="utf-8")

    fontbakery_runs = []
    fontbakery_markdown = ["# FontBakery universal-profile reports", ""]
    bakery_inputs = {
        "static-family": [BUILD / f"{STEM}-Regular.ttf", BUILD / f"{STEM}-Bold.ttf"],
        "variable-font": [BUILD / f"{STEM}-VF.ttf"],
    }
    for run_name, paths in bakery_inputs.items():
        temporary_json = QA / f"fontbakery-{run_name}.json"
        temporary_md = QA / f"fontbakery-{run_name}.md"
        result = run(
            [
                "fontbakery", "check-universal", "--no-progress", "--json", str(temporary_json),
                "--ghmarkdown", str(temporary_md), *(str(path) for path in paths)
            ],
            allow_failure=True,
        )
        fontbakery_runs.append(
            {
                "name": run_name,
                "exitCode": result.returncode,
                "inputs": [str(path.relative_to(PROJECT)) for path in paths],
                "report": json.loads(temporary_json.read_text(encoding="utf-8")),
            }
        )
        fontbakery_markdown.extend(
            [f"## {run_name}", "", temporary_md.read_text(encoding="utf-8"), ""]
        )
        temporary_json.unlink()
        temporary_md.unlink()

    combined_bakery = {
        "fontbakeryVersion": importlib.metadata.version("fontbakery"),
        "profile": "universal",
        "runs": fontbakery_runs,
    }
    fontbakery_json = QA / "fontbakery.json"
    fontbakery_json.write_text(json.dumps(combined_bakery, indent=4) + "\n", encoding="utf-8")
    (QA / "fontbakery.md").write_text("\n".join(fontbakery_markdown), encoding="utf-8")
    counts: Counter[str] = Counter()
    fontbakery_counts(combined_bakery, counts)
    summary = [
        "# Production reference build report",
        "",
        "This is a bounded pipeline proof, not a release-ready font.",
        "",
        f"- Python: `{platform.python_version()}`",
        f"- fontTools: `{fonttools_version}`",
        f"- FontBakery exit codes: `{[item['exitCode'] for item in fontbakery_runs]}` (static family, then variable font)",
        f"- FontBakery statuses found in JSON: `{dict(sorted(counts.items()))}`",
        f"- Local inspection checks: `{sum(check['pass'] for check in checks)}/{len(checks)}` passed",
        "",
        "The full machine-readable evidence is in `inspection.json` and `fontbakery.json`; the complete FontBakery messages are retained in `fontbakery.md`.",
        "",
        "## Exceptions and open production work",
        "",
        "- Only `n`, `o`, space and `.notdef` exist. Missing-script and repertoire failures are expected and must not be waived for a real release.",
        "- There are no accents, anchors, components, kerning groups/pairs, OpenType features, figures, punctuation, capitals or italics.",
        "- FontBakery reports missing uppercase counterparts, NBSP, TrueType smart-dropout instructions and conflicting/excessive vertical metrics in the current export.",
        "- The variable font STAT table has no axis-value records; FontBakery 1.1.0 also raises one internal ERROR while inspecting that absence.",
        "- Style linking and vertical metrics have only been inspected from binaries; macOS and Windows installation/rendering were not tested.",
        "- Outline interpolation is exercised by the VF, but visual review and clipping review still require a human.",
        "- Fontra import/export and a version-named novice tutorial remain pending human validation.",
    ]
    (QA / "SUMMARY.md").write_text("\n".join(summary) + "\n", encoding="utf-8")

    versions = run([sys.executable, "-m", "pip", "freeze"])
    (QA / "environment.txt").write_text(versions.stdout, encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
