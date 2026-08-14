#!/usr/bin/env python3
"""Compile UFO / designspace with fontmake. pip install fontmake"""
from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path

def main() -> int:
    if not shutil.which("fontmake"):
        print("fontmake n'est pas installé. pip install fontmake", file=sys.stderr)
        return 1
    here = Path(__file__).resolve().parent
    ds = here / "Atelier.designspace"
    ufo = here / "Atelier-Regular.ufo"
    if ds.exists():
        subprocess.check_call(
            [
                "fontmake",
                "-m",
                str(ds),
                "-o",
                "variable",
                "--output-path",
                str(here / "Atelier-VF.ttf"),
            ]
        )
        print("Atelier-VF.ttf")
        return 0
    if ufo.exists():
        subprocess.check_call(
            ["fontmake", "-u", str(ufo), "-o", "ttf", "--output-dir", str(here / "build")]
        )
        print("build/")
        return 0
    print("Pas de Atelier.designspace ni de Atelier-Regular.ufo", file=sys.stderr)
    print("Téléchargez le zip depuis les salles 12 / 13, puis relancez ici.", file=sys.stderr)
    return 1

if __name__ == "__main__":
    raise SystemExit(main())
