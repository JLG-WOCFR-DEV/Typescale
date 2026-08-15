import type { PathCommand } from "fontkit";
import type { OutlineMetrics } from "./font-outline";
import { notdefCommands, type TdGlyph } from "./td-outline";
import type { ZipFile } from "./zip-store";

export type UfoStyle = {
  familyName: string;
  styleName: string;
  weightClass: number;
};

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function plist(dict: Record<string, string | number | boolean>): string {
  const body = Object.entries(dict)
    .map(([k, v]) => {
      if (typeof v === "boolean") {
        return `    <key>${k}</key>\n    <${v ? "true" : "false"}/>`;
      }
      if (typeof v === "number") {
        return `    <key>${k}</key>\n    <integer>${Number.isInteger(v) ? v : v}</integer>`.replace(
          /<integer>([^<]*\.[^<]*)<\/integer>/,
          "<real>$1</real>",
        );
      }
      return `    <key>${k}</key>\n    <string>${esc(v)}</string>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
  <dict>
${body}
  </dict>
</plist>
`;
}

function glyphFile(char: string): string {
  if (char === ".notdef") return "_notdef.glif";
  const cp = char.codePointAt(0);
  if (cp == null) return "glyph.glif";
  const prefix = cp <= 0xffff ? "uni" : "u";
  const width = cp <= 0xffff ? 4 : 5;
  return `${prefix}${cp.toString(16).toUpperCase().padStart(width, "0")}.glif`;
}

function glyphName(char: string): string {
  if (char === " ") return "space";
  if (char === ".notdef") return ".notdef";
  return char;
}

function hexUnicode(char: string): string | null {
  if (char === ".notdef" || !char) return null;
  const cp = char.codePointAt(0);
  if (cp == null) return null;
  return cp.toString(16).toUpperCase().padStart(4, "0");
}

function glif(name: string, advance: number, char: string, commands: PathCommand[]): string {
  const uni = hexUnicode(char);
  const contours = toContours(commands)
    .map((pts) => {
      const lines = pts
        .map((p) => {
          if (!p.type) {
            return `      <point x="${fmt(p.x)}" y="${fmt(p.y)}"/>`;
          }
          return `      <point x="${fmt(p.x)}" y="${fmt(p.y)}" type="${p.type}"/>`;
        })
        .join("\n");
      return `    <contour>\n${lines}\n    </contour>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<glyph name="${esc(name)}" format="2">
  <advance width="${Math.round(advance)}"/>
${uni ? `  <unicode hex="${uni}"/>\n` : ""}  <outline>
${contours}
  </outline>
</glyph>
`;
}

type GlifPt = { x: number; y: number; type?: "line" | "curve" | "qcurve" };

function toContours(commands: PathCommand[]): GlifPt[][] {
  const contours: GlifPt[][] = [];
  let cur: GlifPt[] = [];
  for (const c of commands) {
    const a = c.args;
    if (c.command === "moveTo") {
      if (cur.length) contours.push(cur);
      cur = [{ x: a[0], y: a[1], type: "line" }];
    } else if (c.command === "lineTo") {
      cur.push({ x: a[0], y: a[1], type: "line" });
    } else if (c.command === "bezierCurveTo") {
      cur.push({ x: a[0], y: a[1] });
      cur.push({ x: a[2], y: a[3] });
      cur.push({ x: a[4], y: a[5], type: "curve" });
    } else if (c.command === "quadraticCurveTo") {
      cur.push({ x: a[0], y: a[1] });
      cur.push({ x: a[2], y: a[3], type: "qcurve" });
    } else if (c.command === "closePath") {
      if (cur.length) {
        contours.push(cur);
        cur = [];
      }
    }
  }
  if (cur.length) contours.push(cur);
  return contours;
}

function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}

export function ufoFiles(
  folder: string,
  metrics: OutlineMetrics,
  style: UfoStyle,
  glyphs: TdGlyph[],
): ZipFile[] {
  const desc = metrics.descent < 0 ? metrics.descent : -metrics.descent;
  const entries = glyphs.map((g) => ({
    char: g.char,
    name: glyphName(g.char),
    file: glyphFile(g.char),
  }));
  const contents = entries
    .map(({ name, file }) => `    <key>${esc(name)}</key>\n    <string>${esc(file)}</string>`)
    .join("\n");

  const files: ZipFile[] = [
    {
      name: `${folder}/metainfo.plist`,
      text: plist({ creator: "Atelier TD", formatVersion: 3 }),
    },
    {
      name: `${folder}/layercontents.plist`,
      text: `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
  <array>
    <array>
      <string>public.default</string>
      <string>glyphs</string>
    </array>
  </array>
</plist>
`,
    },
    {
      name: `${folder}/fontinfo.plist`,
      text: plist({
        familyName: style.familyName,
        styleName: style.styleName,
        unitsPerEm: metrics.unitsPerEm,
        ascender: Math.round(metrics.ascent),
        descender: Math.round(desc),
        capHeight: Math.round(metrics.capHeight),
        xHeight: Math.round(metrics.xHeight),
        openTypeOS2WeightClass: style.weightClass,
        versionMajor: 0,
        versionMinor: 1,
      }),
    },
    {
      name: `${folder}/glyphs/contents.plist`,
      text: `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
  <dict>
${contents}
  </dict>
</plist>
`,
    },
  ];

  for (const g of glyphs) {
    const n = glyphName(g.char);
    files.push({
      name: `${folder}/glyphs/${glyphFile(g.char)}`,
      text: glif(n, g.advance, g.char === " " ? " " : g.char, g.commands),
    });
  }
  return files;
}

export function withCoreGlyphs(
  metrics: OutlineMetrics,
  glyphs: TdGlyph[],
): TdGlyph[] {
  const have = new Set(glyphs.map((g) => g.char));
  const extra: TdGlyph[] = [];
  if (!have.has(".notdef")) {
    extra.push({
      char: ".notdef",
      advance: metrics.unitsPerEm * 0.65,
      commands: notdefCommands(metrics),
      source: "construction",
    });
  }
  if (!have.has(" ")) {
    extra.push({
      char: " ",
      advance: Math.round(metrics.unitsPerEm * 0.25),
      commands: [],
      source: "construction",
    });
  }
  return [...extra, ...glyphs];
}

export const FONTMAKE_README = `Atelier TD — sources UFO

Chaîne (un export Figma → Fontra → TTF) :

  1. Dessin   Figma, lettres de référence de la famille d’abord
              (onglet Référence), puis le jeu FR. Regular + Bold, mêmes points
  2. Export   Plugin Atelier TD → atelier.json → salle 12
  3. Source   ce dossier : UFO + Atelier.designspace
  4. Valider  Fontra Pak : glisser Atelier.designspace
              https://fontra.xyz  (macOS et Windows)
  5. Fonte    Dans Fontra Pak : Export → TTF (ou OTF)
              TTF s’installe sur Windows et macOS.

Sans Fontra, en ligne de commande :
  fontmake -u Atelier-Regular.ufo -o ttf --output-dir build
  fontmake -m Atelier.designspace -o variable --output-path Atelier-VF.ttf
  pip install fontmake

Le « shaper » de Fontra prévisualise le texte. Il ne dessine pas les lettres.
`;

export const FONTMAKE_PY = `#!/usr/bin/env python3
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
    return 1

if __name__ == "__main__":
    raise SystemExit(main())
`;

export function designspaceXml(familyName: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<designspace format="5.0">
  <axes>
    <axis tag="wght" name="Weight" minimum="400" maximum="700" default="400"/>
  </axes>
  <sources>
    <source filename="Atelier-Regular.ufo" name="Regular" familyname="${familyName}" stylename="Regular">
      <location>
        <dimension name="Weight" xvalue="400"/>
      </location>
    </source>
    <source filename="Atelier-Bold.ufo" name="Bold" familyname="${familyName}" stylename="Bold">
      <location>
        <dimension name="Weight" xvalue="700"/>
      </location>
    </source>
  </sources>
  <instances>
    <instance familyname="${familyName}" stylename="Regular" filename="instance_ttf/Atelier-Regular.ttf">
      <location>
        <dimension name="Weight" xvalue="400"/>
      </location>
    </instance>
    <instance familyname="${familyName}" stylename="Bold" filename="instance_ttf/Atelier-Bold.ttf">
      <location>
        <dimension name="Weight" xvalue="700"/>
      </location>
    </instance>
  </instances>
</designspace>
`;
}
