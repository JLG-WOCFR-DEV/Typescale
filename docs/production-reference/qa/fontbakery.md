# FontBakery universal-profile reports

## static-family

## FontBakery report

fontbakery version: 1.1.0







## Check results



<details><summary>[7] Atelier-Construction-Proof-Regular.ttf</summary>
<div>
<details>
    <summary>🔥 <b>FAIL</b> Ensure the font supports case swapping for all its glyphs. <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#case-mapping">case_mapping</a></summary>
    <div>


> 
> Ensure that no glyph lacks its corresponding upper or lower counterpart
> (but only when unicode supports case-mapping).
> 




> Original proposal: https://github.com/googlefonts/fontbakery/issues/3230





* 🔥 **FAIL** <p>The following glyphs lack their case-swapping counterparts:</p>
<table>
<thead>
<tr>
<th align="left">Glyph present in the font</th>
<th align="left">Missing case-swapping counterpart</th>
</tr>
</thead>
<tbody>
<tr>
<td align="left">U+006E: LATIN SMALL LETTER N</td>
<td align="left">U+004E: LATIN CAPITAL LETTER N</td>
</tr>
<tr>
<td align="left">U+006F: LATIN SMALL LETTER O</td>
<td align="left">U+004F: LATIN CAPITAL LETTER O</td>
</tr>
</tbody>
</table>
 [code: missing-case-counterparts]



</div>
</details>

<details>
    <summary>🔥 <b>FAIL</b> Checking OS/2 usWinAscent & usWinDescent. <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#family-win-ascent-and-descent">family/win_ascent_and_descent</a></summary>
    <div>


> 
> A font's winAscent and winDescent values should be greater than or equal to
> the head table's yMax, abs(yMin) values. If they are less than these values,
> clipping can occur on Windows platforms
> (https://github.com/RedHatBrand/Overpass/issues/33).
> 
> If the font includes tall/deep writing systems such as Arabic or Devanagari,
> the winAscent and winDescent can be greater than the yMax and absolute yMin
> values to accommodate vowel marks.
> 
> When the 'win' Metrics are significantly greater than the UPM, the linespacing
> can appear too loose. To counteract this, enabling the OS/2 fsSelection
> bit 7 (Use_Typo_Metrics), will force Windows to use the OS/2 'typo' values
> instead. This means the font developer can control the linespacing with
> the 'typo' values, whilst avoiding clipping by setting the 'win' values to
> values greater than the yMax and absolute yMin.
> 




> Original proposal: https://github.com/fonttools/fontbakery/issues/4829





* 🔥 **FAIL** <p>OS/2.usWinDescent value 200 is too large. It should be less than double the yMin. Current absolute yMin value is 60</p>
 [code: descent]



</div>
</details>

<details>
    <summary>🔥 <b>FAIL</b> Checking OS/2 Metrics match hhea Metrics. <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#os2-metrics-match-hhea">os2_metrics_match_hhea</a></summary>
    <div>


> 
> OS/2 and hhea vertical metric values should match. This will produce the
> same linespacing on Mac, GNU+Linux and Windows.
> 
> - Mac OS X uses the hhea values.
> - Windows uses OS/2 or Win, depending on the OS or fsSelection bit value.
> 
> When OS/2 and hhea vertical metrics match, the same linespacing results on
> macOS, GNU+Linux and Windows. Note that fixing this issue in a previously
> released font may cause reflow in user documents and unhappy users.
> 




> Original proposal: https://github.com/fonttools/fontbakery/issues/4829





* 🔥 **FAIL** <p>OS/2 sTypoAscender (800) and hhea ascent (1000) must be equal.</p>
 [code: ascender]



</div>
</details>

<details>
    <summary>🔥 <b>FAIL</b> Ensure smart dropout control is enabled in "prep" table instructions. <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#smart-dropout">smart_dropout</a></summary>
    <div>


> 
> This setup is meant to ensure consistent rendering quality for fonts across
> all devices (with different rendering/hinting capabilities).
> 
> Below is the snippet of instructions we expect to see in the fonts:
> B8 01 FF    PUSHW 0x01FF
> 85          SCANCTRL (unconditinally turn on
> dropout control mode)
> B0 04       PUSHB 0x04
> 8D          SCANTYPE (enable smart dropout control)
> 
> "Smart dropout control" means activating rules 1, 2 and 5:
> Rule 1: If a pixel's center falls within the glyph outline,
> that pixel is turned on.
> Rule 2: If a contour falls exactly on a pixel's center,
> that pixel is turned on.
> Rule 5: If a scan line between two adjacent pixel centers
> (either vertical or horizontal) is intersected
> by both an on-Transition contour and an off-Transition
> contour and neither of the pixels was already turned on
> by rules 1 and 2, turn on the pixel which is closer to
> the midpoint between the on-Transition contour and
> off-Transition contour. This is "Smart" dropout control.
> 
> For more detailed info (such as other rules not enabled in this snippet),
> please refer to the TrueType Instruction Set documentation.
> 
> Generally this occurs with unhinted fonts; if you are not using autohinting,
> use gftools-fix-nonhinting (or just gftools-fix-font) to fix this issue.
> 




> Original proposal: https://github.com/fonttools/fontbakery/issues/4829





* 🔥 **FAIL** <p>The 'prep' table does not contain TrueType instructions enabling smart dropout control. To fix, export the font with autohinting enabled, or run ttfautohint on the font, or run the <code>gftools fix-nonhinting</code> script.</p>
 [code: lacks-smart-dropout]



</div>
</details>

<details>
    <summary>🔥 <b>FAIL</b> Font contains glyphs for whitespace characters? <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#whitespace-glyphs">whitespace_glyphs</a></summary>
    <div>


> 
> The OpenType specification recommends that fonts should contain
> glyphs for the following whitespace characters:
> 
> - U+0020 SPACE
> - U+00A0 NO-BREAK SPACE
> 
> The space character is required for text processing, and the no-break
> space is useful to prevent line breaks at its position. It is also
> recommended to have a glyph for the tab character (U+0009) and the
> soft hyphen (U+00AD), but these are not mandatory.
> 




> Original proposal: https://github.com/fonttools/fontbakery/issues/4829





* 🔥 **FAIL** <p>Whitespace glyph missing for codepoint 0x00A0.</p>
 [code: missing-whitespace-glyph-0x00A0]



</div>
</details>

<details>
    <summary>⚠️ <b>WARN</b> Does GPOS table have kerning information? This check skips monospaced fonts as defined by post.isFixedPitch value <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#gpos-kerning-info">gpos_kerning_info</a></summary>
    <div>


> 
> Well-designed fonts use kerning to improve the spacing between
> specific pairs of glyphs. This check ensures that the font has
> kerning information in the GPOS table. It can be ignored if the
> design or writing system does not require kerning.
> 




> Original proposal: https://github.com/fonttools/fontbakery/issues/4829





* ⚠️ **WARN** <p>GPOS table lacks kerning information.</p>
 [code: lacks-kern-info]



</div>
</details>

<details>
    <summary>⚠️ <b>WARN</b> Checking Vertical Metric Linegaps. <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#linegaps">linegaps</a></summary>
    <div>


> 
> The LineGap value is a space added to the line height created by the union
> of the (typo/hhea)Ascender and (typo/hhea)Descender. It is handled differently
> according to the environment.
> 
> This leading value will be added above the text line in most desktop apps.
> It will be shared above and under in web browsers, and ignored in Windows
> if Use_Typo_Metrics is disabled.
> 
> For better linespacing consistency across platforms,
> (typo/hhea)LineGap values must be 0.
> 




> Original proposal: https://github.com/fonttools/fontbakery/issues/4133
> See also: https://googlefonts.github.io/gf-guide/metrics.html





* ⚠️ **WARN** <p>OS/2 sTypoLineGap is not equal to 0.</p>
 [code: OS/2]



</div>
</details>
</div>
</details>

<details><summary>[7] Atelier-Construction-Proof-Bold.ttf</summary>
<div>
<details>
    <summary>🔥 <b>FAIL</b> Ensure the font supports case swapping for all its glyphs. <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#case-mapping">case_mapping</a></summary>
    <div>


> 
> Ensure that no glyph lacks its corresponding upper or lower counterpart
> (but only when unicode supports case-mapping).
> 




> Original proposal: https://github.com/googlefonts/fontbakery/issues/3230





* 🔥 **FAIL** <p>The following glyphs lack their case-swapping counterparts:</p>
<table>
<thead>
<tr>
<th align="left">Glyph present in the font</th>
<th align="left">Missing case-swapping counterpart</th>
</tr>
</thead>
<tbody>
<tr>
<td align="left">U+006E: LATIN SMALL LETTER N</td>
<td align="left">U+004E: LATIN CAPITAL LETTER N</td>
</tr>
<tr>
<td align="left">U+006F: LATIN SMALL LETTER O</td>
<td align="left">U+004F: LATIN CAPITAL LETTER O</td>
</tr>
</tbody>
</table>
 [code: missing-case-counterparts]



</div>
</details>

<details>
    <summary>🔥 <b>FAIL</b> Checking OS/2 usWinAscent & usWinDescent. <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#family-win-ascent-and-descent">family/win_ascent_and_descent</a></summary>
    <div>


> 
> A font's winAscent and winDescent values should be greater than or equal to
> the head table's yMax, abs(yMin) values. If they are less than these values,
> clipping can occur on Windows platforms
> (https://github.com/RedHatBrand/Overpass/issues/33).
> 
> If the font includes tall/deep writing systems such as Arabic or Devanagari,
> the winAscent and winDescent can be greater than the yMax and absolute yMin
> values to accommodate vowel marks.
> 
> When the 'win' Metrics are significantly greater than the UPM, the linespacing
> can appear too loose. To counteract this, enabling the OS/2 fsSelection
> bit 7 (Use_Typo_Metrics), will force Windows to use the OS/2 'typo' values
> instead. This means the font developer can control the linespacing with
> the 'typo' values, whilst avoiding clipping by setting the 'win' values to
> values greater than the yMax and absolute yMin.
> 




> Original proposal: https://github.com/fonttools/fontbakery/issues/4829





* 🔥 **FAIL** <p>OS/2.usWinDescent value 200 is too large. It should be less than double the yMin. Current absolute yMin value is 60</p>
 [code: descent]



</div>
</details>

<details>
    <summary>🔥 <b>FAIL</b> Checking OS/2 Metrics match hhea Metrics. <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#os2-metrics-match-hhea">os2_metrics_match_hhea</a></summary>
    <div>


> 
> OS/2 and hhea vertical metric values should match. This will produce the
> same linespacing on Mac, GNU+Linux and Windows.
> 
> - Mac OS X uses the hhea values.
> - Windows uses OS/2 or Win, depending on the OS or fsSelection bit value.
> 
> When OS/2 and hhea vertical metrics match, the same linespacing results on
> macOS, GNU+Linux and Windows. Note that fixing this issue in a previously
> released font may cause reflow in user documents and unhappy users.
> 




> Original proposal: https://github.com/fonttools/fontbakery/issues/4829





* 🔥 **FAIL** <p>OS/2 sTypoAscender (800) and hhea ascent (1000) must be equal.</p>
 [code: ascender]



</div>
</details>

<details>
    <summary>🔥 <b>FAIL</b> Ensure smart dropout control is enabled in "prep" table instructions. <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#smart-dropout">smart_dropout</a></summary>
    <div>


> 
> This setup is meant to ensure consistent rendering quality for fonts across
> all devices (with different rendering/hinting capabilities).
> 
> Below is the snippet of instructions we expect to see in the fonts:
> B8 01 FF    PUSHW 0x01FF
> 85          SCANCTRL (unconditinally turn on
> dropout control mode)
> B0 04       PUSHB 0x04
> 8D          SCANTYPE (enable smart dropout control)
> 
> "Smart dropout control" means activating rules 1, 2 and 5:
> Rule 1: If a pixel's center falls within the glyph outline,
> that pixel is turned on.
> Rule 2: If a contour falls exactly on a pixel's center,
> that pixel is turned on.
> Rule 5: If a scan line between two adjacent pixel centers
> (either vertical or horizontal) is intersected
> by both an on-Transition contour and an off-Transition
> contour and neither of the pixels was already turned on
> by rules 1 and 2, turn on the pixel which is closer to
> the midpoint between the on-Transition contour and
> off-Transition contour. This is "Smart" dropout control.
> 
> For more detailed info (such as other rules not enabled in this snippet),
> please refer to the TrueType Instruction Set documentation.
> 
> Generally this occurs with unhinted fonts; if you are not using autohinting,
> use gftools-fix-nonhinting (or just gftools-fix-font) to fix this issue.
> 




> Original proposal: https://github.com/fonttools/fontbakery/issues/4829





* 🔥 **FAIL** <p>The 'prep' table does not contain TrueType instructions enabling smart dropout control. To fix, export the font with autohinting enabled, or run ttfautohint on the font, or run the <code>gftools fix-nonhinting</code> script.</p>
 [code: lacks-smart-dropout]



</div>
</details>

<details>
    <summary>🔥 <b>FAIL</b> Font contains glyphs for whitespace characters? <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#whitespace-glyphs">whitespace_glyphs</a></summary>
    <div>


> 
> The OpenType specification recommends that fonts should contain
> glyphs for the following whitespace characters:
> 
> - U+0020 SPACE
> - U+00A0 NO-BREAK SPACE
> 
> The space character is required for text processing, and the no-break
> space is useful to prevent line breaks at its position. It is also
> recommended to have a glyph for the tab character (U+0009) and the
> soft hyphen (U+00AD), but these are not mandatory.
> 




> Original proposal: https://github.com/fonttools/fontbakery/issues/4829





* 🔥 **FAIL** <p>Whitespace glyph missing for codepoint 0x00A0.</p>
 [code: missing-whitespace-glyph-0x00A0]



</div>
</details>

<details>
    <summary>⚠️ <b>WARN</b> Does GPOS table have kerning information? This check skips monospaced fonts as defined by post.isFixedPitch value <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#gpos-kerning-info">gpos_kerning_info</a></summary>
    <div>


> 
> Well-designed fonts use kerning to improve the spacing between
> specific pairs of glyphs. This check ensures that the font has
> kerning information in the GPOS table. It can be ignored if the
> design or writing system does not require kerning.
> 




> Original proposal: https://github.com/fonttools/fontbakery/issues/4829





* ⚠️ **WARN** <p>GPOS table lacks kerning information.</p>
 [code: lacks-kern-info]



</div>
</details>

<details>
    <summary>⚠️ <b>WARN</b> Checking Vertical Metric Linegaps. <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#linegaps">linegaps</a></summary>
    <div>


> 
> The LineGap value is a space added to the line height created by the union
> of the (typo/hhea)Ascender and (typo/hhea)Descender. It is handled differently
> according to the environment.
> 
> This leading value will be added above the text line in most desktop apps.
> It will be shared above and under in web browsers, and ignored in Windows
> if Use_Typo_Metrics is disabled.
> 
> For better linespacing consistency across platforms,
> (typo/hhea)LineGap values must be 0.
> 




> Original proposal: https://github.com/fonttools/fontbakery/issues/4133
> See also: https://googlefonts.github.io/gf-guide/metrics.html





* ⚠️ **WARN** <p>OS/2 sTypoLineGap is not equal to 0.</p>
 [code: OS/2]



</div>
</details>
</div>
</details>




### Summary

| 💥 ERROR | ☠ FATAL | 🔥 FAIL | ⚠️ WARN | ⏩ SKIP | ℹ️ INFO | ✅ PASS | 🔎 DEBUG | 
| ---|---|---|---|---|---|---|---|
| 0 | 0 | 10 | 4 | 97 | 8 | 123 | 0 | 
| 0% | 0% | 4% | 2% | 40% | 3% | 51% | 0% | 



**Note:** The following loglevels were omitted in this report:


* SKIP
* INFO
* PASS
* DEBUG


## variable-font

## FontBakery report

fontbakery version: 1.1.0







## Check results



<details><summary>[10] Atelier-Construction-Proof-VF.ttf</summary>
<div>
<details>
    <summary>💥 <b>ERROR</b> Combined length of family and style must not exceed 31 characters. <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#name-family-and-style-max-length">name/family_and_style_max_length</a></summary>
    <div>


> 
> This check ensures that the length of name table entries is not
> too long, as this causes problems in some environments.
> 
> Background on length limit (credit to Aaron Bell at google/fonts/issues/9185):
> 
> The font dropdown in Microsoft Office on PC is driven by the older
> GDI font enumeration and rendering technology. GDI uses LOGFONTA
> (https://learn.microsoft.com/en-us/windows/win32/api/wingdi/ns-wingdi-logfonta)
> to define the attributes of a font, and CHAR lfFaceName[LF_FACESIZE];
> to define the font name. The problem, though, is that the string lfFaceName
> is restricted to 32 characters, including the terminating NULL.
> 
> In a variable font where the master location is at a location with a
> significant number of characters, say, “ExtraLight”, name ID 1 can become
> quite long (eg: “Chiron Hei HK ExtraLight”). However, in determining the
> font name, Microsoft will prioritize name ID 16 over name ID 1. So this
> lets one reduce the character count back to the standard font name
> (eg: “Chiron Hei HK”).
> 




> Original proposal: https://github.com/fonttools/fontbakery/issues/1488
> See also: https://github.com/fonttools/fontbakery/issues/2179





* 💥 **ERROR** <p>Failed with AttributeError: 'NoneType' object has no attribute 'AxisValue'</p>
<pre><code>  File &quot;/private/tmp/typescale-production-reference-venv/lib/python3.12/site-packages/fontbakery/checkrunner.py&quot;, line 223, in _run_check
    subresults = list(subresults)
                 ^^^^^^^^^^^^^^^^
  File &quot;/private/tmp/typescale-production-reference-venv/lib/python3.12/site-packages/fontbakery/checks/name/family_and_style_max_length.py&quot;, line 89, in check_name_family_and_style_max_length
    for value in ttFont[&quot;STAT&quot;].table.AxisValueArray.AxisValue:
                 ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^

</code></pre>
 [code: failed-check]



</div>
</details>

<details>
    <summary>🔥 <b>FAIL</b> Ensure the font supports case swapping for all its glyphs. <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#case-mapping">case_mapping</a></summary>
    <div>


> 
> Ensure that no glyph lacks its corresponding upper or lower counterpart
> (but only when unicode supports case-mapping).
> 




> Original proposal: https://github.com/googlefonts/fontbakery/issues/3230





* 🔥 **FAIL** <p>The following glyphs lack their case-swapping counterparts:</p>
<table>
<thead>
<tr>
<th align="left">Glyph present in the font</th>
<th align="left">Missing case-swapping counterpart</th>
</tr>
</thead>
<tbody>
<tr>
<td align="left">U+006E: LATIN SMALL LETTER N</td>
<td align="left">U+004E: LATIN CAPITAL LETTER N</td>
</tr>
<tr>
<td align="left">U+006F: LATIN SMALL LETTER O</td>
<td align="left">U+004F: LATIN CAPITAL LETTER O</td>
</tr>
</tbody>
</table>
 [code: missing-case-counterparts]



</div>
</details>

<details>
    <summary>🔥 <b>FAIL</b> Checking OS/2 usWinAscent & usWinDescent. <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#family-win-ascent-and-descent">family/win_ascent_and_descent</a></summary>
    <div>


> 
> A font's winAscent and winDescent values should be greater than or equal to
> the head table's yMax, abs(yMin) values. If they are less than these values,
> clipping can occur on Windows platforms
> (https://github.com/RedHatBrand/Overpass/issues/33).
> 
> If the font includes tall/deep writing systems such as Arabic or Devanagari,
> the winAscent and winDescent can be greater than the yMax and absolute yMin
> values to accommodate vowel marks.
> 
> When the 'win' Metrics are significantly greater than the UPM, the linespacing
> can appear too loose. To counteract this, enabling the OS/2 fsSelection
> bit 7 (Use_Typo_Metrics), will force Windows to use the OS/2 'typo' values
> instead. This means the font developer can control the linespacing with
> the 'typo' values, whilst avoiding clipping by setting the 'win' values to
> values greater than the yMax and absolute yMin.
> 




> Original proposal: https://github.com/fonttools/fontbakery/issues/4829





* 🔥 **FAIL** <p>OS/2.usWinDescent value 200 is too large. It should be less than double the yMin. Current absolute yMin value is 60</p>
 [code: descent]



</div>
</details>

<details>
    <summary>🔥 <b>FAIL</b> Checking if STAT entries matches fvar and vice versa. <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#inconsistencies-between-fvar-STAT">inconsistencies_between_fvar_STAT</a></summary>
    <div>


> 
> Check for inconsistencies in names and values between the fvar instances
> and STAT table. Inconsistencies may cause issues in apps like Adobe InDesign.
> 




> Original proposal: https://github.com/fonttools/fontbakery/pull/3636





* 🔥 **FAIL** <p>Regular: 'wght' axis value '400.0' missing in STAT table.</p>
 [code: missing-fvar-instance-axis-value]



* 🔥 **FAIL** <p>Bold: 'wght' axis value '700.0' missing in STAT table.</p>
 [code: missing-fvar-instance-axis-value]



</div>
</details>

<details>
    <summary>🔥 <b>FAIL</b> Checking OS/2 Metrics match hhea Metrics. <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#os2-metrics-match-hhea">os2_metrics_match_hhea</a></summary>
    <div>


> 
> OS/2 and hhea vertical metric values should match. This will produce the
> same linespacing on Mac, GNU+Linux and Windows.
> 
> - Mac OS X uses the hhea values.
> - Windows uses OS/2 or Win, depending on the OS or fsSelection bit value.
> 
> When OS/2 and hhea vertical metrics match, the same linespacing results on
> macOS, GNU+Linux and Windows. Note that fixing this issue in a previously
> released font may cause reflow in user documents and unhappy users.
> 




> Original proposal: https://github.com/fonttools/fontbakery/issues/4829





* 🔥 **FAIL** <p>OS/2 sTypoAscender (800) and hhea ascent (1000) must be equal.</p>
 [code: ascender]



</div>
</details>

<details>
    <summary>🔥 <b>FAIL</b> Ensure smart dropout control is enabled in "prep" table instructions. <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#smart-dropout">smart_dropout</a></summary>
    <div>


> 
> This setup is meant to ensure consistent rendering quality for fonts across
> all devices (with different rendering/hinting capabilities).
> 
> Below is the snippet of instructions we expect to see in the fonts:
> B8 01 FF    PUSHW 0x01FF
> 85          SCANCTRL (unconditinally turn on
> dropout control mode)
> B0 04       PUSHB 0x04
> 8D          SCANTYPE (enable smart dropout control)
> 
> "Smart dropout control" means activating rules 1, 2 and 5:
> Rule 1: If a pixel's center falls within the glyph outline,
> that pixel is turned on.
> Rule 2: If a contour falls exactly on a pixel's center,
> that pixel is turned on.
> Rule 5: If a scan line between two adjacent pixel centers
> (either vertical or horizontal) is intersected
> by both an on-Transition contour and an off-Transition
> contour and neither of the pixels was already turned on
> by rules 1 and 2, turn on the pixel which is closer to
> the midpoint between the on-Transition contour and
> off-Transition contour. This is "Smart" dropout control.
> 
> For more detailed info (such as other rules not enabled in this snippet),
> please refer to the TrueType Instruction Set documentation.
> 
> Generally this occurs with unhinted fonts; if you are not using autohinting,
> use gftools-fix-nonhinting (or just gftools-fix-font) to fix this issue.
> 




> Original proposal: https://github.com/fonttools/fontbakery/issues/4829





* 🔥 **FAIL** <p>The 'prep' table does not contain TrueType instructions enabling smart dropout control. To fix, export the font with autohinting enabled, or run ttfautohint on the font, or run the <code>gftools fix-nonhinting</code> script.</p>
 [code: lacks-smart-dropout]



</div>
</details>

<details>
    <summary>🔥 <b>FAIL</b> Font contains glyphs for whitespace characters? <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#whitespace-glyphs">whitespace_glyphs</a></summary>
    <div>


> 
> The OpenType specification recommends that fonts should contain
> glyphs for the following whitespace characters:
> 
> - U+0020 SPACE
> - U+00A0 NO-BREAK SPACE
> 
> The space character is required for text processing, and the no-break
> space is useful to prevent line breaks at its position. It is also
> recommended to have a glyph for the tab character (U+0009) and the
> soft hyphen (U+00AD), but these are not mandatory.
> 




> Original proposal: https://github.com/fonttools/fontbakery/issues/4829





* 🔥 **FAIL** <p>Whitespace glyph missing for codepoint 0x00A0.</p>
 [code: missing-whitespace-glyph-0x00A0]



</div>
</details>

<details>
    <summary>⚠️ <b>WARN</b> Does GPOS table have kerning information? This check skips monospaced fonts as defined by post.isFixedPitch value <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#gpos-kerning-info">gpos_kerning_info</a></summary>
    <div>


> 
> Well-designed fonts use kerning to improve the spacing between
> specific pairs of glyphs. This check ensures that the font has
> kerning information in the GPOS table. It can be ignored if the
> design or writing system does not require kerning.
> 




> Original proposal: https://github.com/fonttools/fontbakery/issues/4829





* ⚠️ **WARN** <p>GPOS table lacks kerning information.</p>
 [code: lacks-kern-info]



</div>
</details>

<details>
    <summary>⚠️ <b>WARN</b> Checking Vertical Metric Linegaps. <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#linegaps">linegaps</a></summary>
    <div>


> 
> The LineGap value is a space added to the line height created by the union
> of the (typo/hhea)Ascender and (typo/hhea)Descender. It is handled differently
> according to the environment.
> 
> This leading value will be added above the text line in most desktop apps.
> It will be shared above and under in web browsers, and ignored in Windows
> if Use_Typo_Metrics is disabled.
> 
> For better linespacing consistency across platforms,
> (typo/hhea)LineGap values must be 0.
> 




> Original proposal: https://github.com/fonttools/fontbakery/issues/4133
> See also: https://googlefonts.github.io/gf-guide/metrics.html





* ⚠️ **WARN** <p>OS/2 sTypoLineGap is not equal to 0.</p>
 [code: OS/2]



</div>
</details>

<details>
    <summary>⚠️ <b>WARN</b> Ensure variable fonts include an avar table. <a href="https://fontbakery.readthedocs.io/en/stable/fontbakery/checks/universal.html#mandatory-avar-table">mandatory_avar_table</a></summary>
    <div>


> 
> Most variable fonts should include an avar table to correctly define
> axes progression rates.
> 
> For example, a weight axis from 0% to 100% doesn't map directly to 100 to 1000,
> because a 10% progression from 0% may be too much to define the 200,
> while 90% may be too little to define the 900.
> 
> If the progression rates of axes is linear, this check can be ignored.
> Fontmake will also skip adding an avar table if the progression rates
> are linear. However, it is still recommended that designers visually proof
> each instance is at the expected weight, width etc.
> 




> Original proposal: https://github.com/fonttools/fontbakery/issues/3100





* ⚠️ **WARN** <p>This variable font does not have an avar table. Most variable fonts should include an avar table to correctly define axes progression rates.</p>
 [code: missing-avar]



</div>
</details>
</div>
</details>




### Summary

| 💥 ERROR | ☠ FATAL | 🔥 FAIL | ⚠️ WARN | ⏩ SKIP | ℹ️ INFO | ✅ PASS | 🔎 DEBUG | 
| ---|---|---|---|---|---|---|---|
| 1 | 0 | 6 | 3 | 27 | 4 | 86 | 0 | 
| 1% | 0% | 5% | 2% | 21% | 3% | 68% | 0% | 



**Note:** The following loglevels were omitted in this report:


* SKIP
* INFO
* PASS
* DEBUG

