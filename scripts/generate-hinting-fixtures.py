#!/usr/bin/env python3
"""Generate small, reproducible FreeType grayscale fixtures for room 07.

Run with the pinned temporary tooling used for the committed fixture:
  python3 -m venv /private/tmp/typescale-hinting-venv
  /private/tmp/typescale-hinting-venv/bin/pip install 'fonttools[woff]==4.60.1'
  /private/tmp/typescale-hinting-venv/bin/python scripts/generate-hinting-fixtures.py --write
"""

from __future__ import annotations

import argparse
import base64
import ctypes
import hashlib
import json
import platform
import subprocess
import tempfile
from pathlib import Path

from fontTools import __version__ as fonttools_version
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "src/data/hinting-fixtures.json"
LIBRARY_CANDIDATES = (
    Path("/opt/homebrew/lib/libfreetype.dylib"),
    Path("/usr/local/lib/libfreetype.dylib"),
)
FONTS = {
    "eb-garamond": {
        "family": "EB Garamond",
        "package": "@fontsource/eb-garamond",
        "upstream": "https://github.com/octaviopardo/EBGaramond12",
    },
    "inter": {
        "family": "Inter",
        "package": "@fontsource/inter",
        "upstream": "https://github.com/rsms/inter",
    },
    "ibm-plex-sans": {
        "family": "IBM Plex Sans",
        "package": "@fontsource/ibm-plex-sans",
        "upstream": "https://github.com/IBM/plex",
    },
}
GLYPHS = ("n", "o")
PPEMS = (11, 16, 24)
MODES = {
    "native": 4 | (1 << 15),  # FT_LOAD_RENDER | FT_LOAD_NO_AUTOHINT
    "unhinted": 4 | (1 << 1),  # FT_LOAD_RENDER | FT_LOAD_NO_HINTING
    "autohint": 4 | (1 << 5),  # FT_LOAD_RENDER | FT_LOAD_FORCE_AUTOHINT
}


class FT_Generic(ctypes.Structure):
    _fields_ = [("data", ctypes.c_void_p), ("finalizer", ctypes.c_void_p)]


class FT_Vector(ctypes.Structure):
    _fields_ = [("x", ctypes.c_long), ("y", ctypes.c_long)]


class FT_BBox(ctypes.Structure):
    _fields_ = [("xMin", ctypes.c_long), ("yMin", ctypes.c_long), ("xMax", ctypes.c_long), ("yMax", ctypes.c_long)]


class FT_Glyph_Metrics(ctypes.Structure):
    _fields_ = [(name, ctypes.c_long) for name in ("width", "height", "horiBearingX", "horiBearingY", "horiAdvance", "vertBearingX", "vertBearingY", "vertAdvance")]


class FT_Bitmap(ctypes.Structure):
    _fields_ = [("rows", ctypes.c_uint), ("width", ctypes.c_uint), ("pitch", ctypes.c_int), ("buffer", ctypes.POINTER(ctypes.c_ubyte)), ("num_grays", ctypes.c_ushort), ("pixel_mode", ctypes.c_ubyte), ("palette_mode", ctypes.c_ubyte), ("palette", ctypes.c_void_p)]


class FT_GlyphSlotRec(ctypes.Structure):
    pass


FT_GlyphSlot = ctypes.POINTER(FT_GlyphSlotRec)
FT_GlyphSlotRec._fields_ = [
    ("library", ctypes.c_void_p), ("face", ctypes.c_void_p), ("next", FT_GlyphSlot),
    ("glyph_index", ctypes.c_uint), ("generic", FT_Generic), ("metrics", FT_Glyph_Metrics),
    ("linearHoriAdvance", ctypes.c_long), ("linearVertAdvance", ctypes.c_long),
    ("advance", FT_Vector), ("format", ctypes.c_uint32), ("bitmap", FT_Bitmap),
    ("bitmap_left", ctypes.c_int), ("bitmap_top", ctypes.c_int),
]


class FT_FaceRec(ctypes.Structure):
    _fields_ = [
        ("num_faces", ctypes.c_long), ("face_index", ctypes.c_long), ("face_flags", ctypes.c_long),
        ("style_flags", ctypes.c_long), ("num_glyphs", ctypes.c_long), ("family_name", ctypes.c_char_p),
        ("style_name", ctypes.c_char_p), ("num_fixed_sizes", ctypes.c_int), ("available_sizes", ctypes.c_void_p),
        ("num_charmaps", ctypes.c_int), ("charmaps", ctypes.c_void_p), ("generic", FT_Generic),
        ("bbox", FT_BBox), ("units_per_EM", ctypes.c_ushort), ("ascender", ctypes.c_short),
        ("descender", ctypes.c_short), ("height", ctypes.c_short), ("max_advance_width", ctypes.c_short),
        ("max_advance_height", ctypes.c_short), ("underline_position", ctypes.c_short),
        ("underline_thickness", ctypes.c_short), ("glyph", FT_GlyphSlot),
    ]


FT_Face = ctypes.POINTER(FT_FaceRec)


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def freetype_library():
    path = next((candidate for candidate in LIBRARY_CANDIDATES if candidate.exists()), None)
    if path is None:
        raise SystemExit("FreeType dylib not found in the supported Homebrew paths")
    library = ctypes.CDLL(str(path))
    library.FT_Init_FreeType.argtypes = [ctypes.POINTER(ctypes.c_void_p)]
    library.FT_New_Face.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_long, ctypes.POINTER(FT_Face)]
    library.FT_Set_Char_Size.argtypes = [FT_Face, ctypes.c_long, ctypes.c_long, ctypes.c_uint, ctypes.c_uint]
    library.FT_Get_Char_Index.argtypes = [FT_Face, ctypes.c_ulong]
    library.FT_Get_Char_Index.restype = ctypes.c_uint
    library.FT_Load_Glyph.argtypes = [FT_Face, ctypes.c_uint, ctypes.c_int32]
    library.FT_Done_Face.argtypes = [FT_Face]
    library.FT_Done_FreeType.argtypes = [ctypes.c_void_p]
    library.FT_Library_Version.argtypes = [ctypes.c_void_p, ctypes.POINTER(ctypes.c_int), ctypes.POINTER(ctypes.c_int), ctypes.POINTER(ctypes.c_int)]
    handle = ctypes.c_void_p()
    check(library.FT_Init_FreeType(ctypes.byref(handle)), "FT_Init_FreeType")
    major, minor, patch = ctypes.c_int(), ctypes.c_int(), ctypes.c_int()
    library.FT_Library_Version(handle, ctypes.byref(major), ctypes.byref(minor), ctypes.byref(patch))
    return library, handle, str(path), f"{major.value}.{minor.value}.{patch.value}"


def check(error: int, operation: str) -> None:
    if error:
        raise RuntimeError(f"{operation} failed with FreeType error {error}")


def inspect_glyph(font: TTFont, character: str) -> dict:
    glyph_name = font.getBestCmap().get(ord(character))
    if not glyph_name or "glyf" not in font:
        return {
            "name": glyph_name,
            "hasInstructions": False,
            "instructionBytes": 0,
            "instructionSha256": None,
            "bounds": None,
        }
    glyph = font["glyf"][glyph_name]
    bytecode = bytes(glyph.program.getBytecode()) if glyph.program else b""
    return {
        "name": glyph_name,
        "hasInstructions": bool(bytecode),
        "instructionBytes": len(bytecode),
        "instructionSha256": hashlib.sha256(bytecode).hexdigest() if bytecode else None,
        "bounds": {
            "xMin": glyph.xMin,
            "yMin": glyph.yMin,
            "xMax": glyph.xMax,
            "yMax": glyph.yMax,
        },
    }


def decompose(source: Path, destination: Path) -> dict:
    font = TTFont(source, recalcTimestamp=False, lazy=False)
    tables = set(font.keys())
    glyphs = {character: inspect_glyph(font, character) for character in GLYPHS}
    n_bounds = glyphs["n"]["bounds"]
    if n_bounds:
        for glyph in glyphs.values():
            bounds = glyph["bounds"]
            glyph["verticalDeltaFromN"] = (
                {
                    "topFontUnits": bounds["yMax"] - n_bounds["yMax"],
                    "bottomFontUnits": n_bounds["yMin"] - bounds["yMin"],
                }
                if bounds
                else None
            )
    font.flavor = None
    font.save(destination, reorderTables=False)
    font.close()
    instruction_tables = sorted(tag for tag in ("cvt ", "fpgm", "prep") if tag in tables)
    return {
        "outlineFormat": "glyf" if "glyf" in tables else "CFF2" if "CFF2" in tables else "CFF " if "CFF " in tables else "unknown",
        "instructionTables": instruction_tables,
        "glyphHasInstructions": glyphs["n"]["instructionBytes"] > 0,
        "nativeHintingApplicable": glyphs["n"]["instructionBytes"] > 0,
        "glyphs": glyphs,
    }


def bitmap_bytes(bitmap: FT_Bitmap) -> bytes:
    if bitmap.pixel_mode != 2:
        raise RuntimeError(f"Expected FT_PIXEL_MODE_GRAY (2), got {bitmap.pixel_mode}")
    pitch = abs(bitmap.pitch)
    packed = bytearray()
    for y in range(bitmap.rows):
        source_y = y if bitmap.pitch >= 0 else bitmap.rows - 1 - y
        address = ctypes.addressof(bitmap.buffer.contents) + source_y * pitch
        packed.extend(ctypes.string_at(address, bitmap.width))
    return bytes(packed)


def render(library, handle, path: Path, glyph: str, ppem: int, mode: str) -> dict:
    face = FT_Face()
    check(library.FT_New_Face(handle, str(path).encode(), 0, ctypes.byref(face)), "FT_New_Face")
    try:
        check(library.FT_Set_Char_Size(face, 0, ppem * 64, 72, 72), "FT_Set_Char_Size")
        glyph_index = library.FT_Get_Char_Index(face, ord(glyph))
        check(library.FT_Load_Glyph(face, glyph_index, MODES[mode]), "FT_Load_Glyph")
        slot = face.contents.glyph.contents
        bitmap = slot.bitmap
        pixels = bitmap_bytes(bitmap)
        return {
            "fontId": None, "glyph": glyph, "glyphIndex": glyph_index, "ppem": ppem, "mode": mode,
            "loadFlags": MODES[mode], "renderMode": "FT_RENDER_MODE_NORMAL", "pixelMode": "FT_PIXEL_MODE_GRAY",
            "width": bitmap.width, "height": bitmap.rows, "left": slot.bitmap_left, "top": slot.bitmap_top,
            "advanceX26d6": slot.advance.x, "bearingX26d6": slot.metrics.horiBearingX,
            "bearingY26d6": slot.metrics.horiBearingY, "bitmapBase64": base64.b64encode(pixels).decode("ascii"),
        }
    finally:
        library.FT_Done_Face(face)


def generate() -> dict:
    library, handle, library_path, version = freetype_library()
    try:
        fonts = []
        samples = []
        with tempfile.TemporaryDirectory(prefix="atelier-hinting-") as directory:
            for font_id, metadata in FONTS.items():
                package_root = ROOT / "node_modules" / metadata["package"]
                source = package_root / "files" / f"{font_id}-latin-400-normal.woff2"
                license_path = package_root / "LICENSE"
                package = json.loads((package_root / "package.json").read_text(encoding="utf-8"))
                sfnt = Path(directory) / f"{font_id}.ttf"
                inspection = decompose(source, sfnt)
                fonts.append({
                    "id": font_id,
                    "family": metadata["family"],
                    "sourcePackage": f'{metadata["package"]}@{package["version"]}',
                    "sourcePath": str(source.relative_to(ROOT)),
                    "sourceSha256": sha256(source),
                    "sfntSha256": sha256(sfnt),
                    "licenseId": package["license"],
                    "licensePath": str(license_path.relative_to(ROOT)),
                    "licenseSha256": sha256(license_path),
                    "upstreamUrl": metadata["upstream"],
                    **inspection,
                })
                for glyph in GLYPHS:
                    for ppem in PPEMS:
                        for mode in MODES:
                            sample = render(library, handle, sfnt, glyph, ppem, mode)
                            sample["fontId"] = font_id
                            samples.append(sample)
        return {
            "schemaVersion": 2,
            "protocol": {"glyph": "n", "defaultGlyph": "n", "glyphs": list(GLYPHS), "ppem": list(PPEMS), "dpi": 72, "renderMode": "FT_RENDER_MODE_NORMAL", "antialiasing": "8-bit grayscale coverage", "modes": {"native": "FT_LOAD_RENDER | FT_LOAD_NO_AUTOHINT | FT_LOAD_TARGET_NORMAL", "unhinted": "FT_LOAD_RENDER | FT_LOAD_NO_HINTING | FT_LOAD_TARGET_NORMAL", "autohint": "FT_LOAD_RENDER | FT_LOAD_FORCE_AUTOHINT | FT_LOAD_TARGET_NORMAL"}},
            "engine": {"name": "FreeType", "version": version, "libraryPath": library_path, "fontToolsVersion": fonttools_version, "generatorPython": platform.python_version()},
            "sources": ["https://freetype.org/freetype2/docs/reference/ft2-glyph_retrieval.html", "https://freetype.org/freetype2/docs/hinting/text-rendering-general.html"],
            "reproduce": ["python3 -m venv /private/tmp/typescale-hinting-venv", "/private/tmp/typescale-hinting-venv/bin/pip install 'fonttools[woff]==4.60.1'", "/private/tmp/typescale-hinting-venv/bin/python scripts/generate-hinting-fixtures.py --check"],
            "fonts": fonts, "samples": samples,
        }
    finally:
        library.FT_Done_FreeType(handle)


def main() -> None:
    parser = argparse.ArgumentParser()
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--write", action="store_true")
    group.add_argument("--check", action="store_true")
    args = parser.parse_args()
    generated = generate()
    if args.write:
        OUTPUT.write_text(
            json.dumps(generated, ensure_ascii=False, indent=4, sort_keys=True) + "\n",
            encoding="utf-8",
        )
        formatter = ROOT / "node_modules/.bin/oxfmt"
        if not formatter.exists():
            raise SystemExit("oxfmt is required to write the canonical fixture; run npm install")
        subprocess.run(
            [str(formatter), "--write", str(OUTPUT)],
            cwd=ROOT,
            check=True,
        )
    else:
        try:
            committed = json.loads(OUTPUT.read_text(encoding="utf-8"))
        except (FileNotFoundError, json.JSONDecodeError):
            committed = None
        if committed != generated:
            raise SystemExit("hinting fixtures are stale; run with --write using the pinned tooling")


if __name__ == "__main__":
    main()
