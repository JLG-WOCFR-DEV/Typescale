/* global document, window */
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { chromium, firefox, webkit } from 'playwright-core';

const require = createRequire(import.meta.url);
const registry = await readFile(new URL('../src/rooms/registry.ts', import.meta.url), 'utf8');
const rooms = Array.from(registry.matchAll(/^ {8}id: '([^']+)'/gm), match => match[1]);
const profiles = {
    light: ['fr', 'light', 1440, 900, 'standard'],
    dark: ['fr', 'dark', 3440, 1304, 'comfort'],
    mobile: ['en', 'dark', 390, 844, 'standard'],
    reflow: ['fr', 'light', 320, 800, 'projection'],
    forced: ['en', 'dark', 1366, 768, 'comfort'],
    forcedLight: ['fr', 'light', 1366, 768, 'standard'],
};
const engine = process.env.A11Y_ENGINE || 'chromium';
const engines = { chromium, firefox, webkit };
assert(Object.hasOwn(engines, engine), 'Unknown browser engine: ' + engine);
const browser = await engines[engine].launch({
    ...(engine === 'chromium' ? { channel: process.env.CHROME_CHANNEL || 'chrome' } : {}),
    headless: true,
});
const results = [];
const base = process.env.ATELIER_URL || 'http://127.0.0.1:1420';
const controlSelector =
    'button, a[href], input, textarea, select, summary, [role=button], [role=radio], [role=tab], [role=slider]';

function textContrast({ selector, allText = false }) {
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const colors = new Map();
    function rgba(color) {
        if (!colors.has(color)) {
            ctx.clearRect(0, 0, 1, 1);
            ctx.fillStyle = color;
            ctx.fillRect(0, 0, 1, 1);
            colors.set(color, Array.from(ctx.getImageData(0, 0, 1, 1).data));
        }
        return colors.get(color);
    }
    function over(front, back) {
        const a = front[3] + back[3] * (1 - front[3]);
        return [
            ...front
                .slice(0, 3)
                .map((v, i) => (a ? (v * front[3] + back[i] * back[3] * (1 - front[3])) / a : 0)),
            a,
        ];
    }
    const pixel = color => {
        const [r, g, b, a] = rgba(color);
        return [r, g, b, a / 255];
    };
    const luminance = rgb =>
        rgb
            .map(v => v / 255)
            .map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
            .reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i], 0);
    const findings = [];
    let checked = 0;
    for (const control of document.querySelectorAll(selector)) {
        if (
            !control.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
            !control.getClientRects().length ||
            control.closest(':disabled,[aria-disabled=true]')
        )
            continue;
        const parts = allText
            ? [control]
            : [control, ...control.querySelectorAll('span,small,strong,em,code')];
        for (const el of parts) {
            if (
                !el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
                el.closest(
                    '[aria-hidden=true],.sr-only,style,script,option,optgroup,svg,template'
                ) ||
                !el.getClientRects().length
            )
                continue;
            const label =
                Array.from(el.childNodes)
                    .filter(n => n.nodeType === 3)
                    .map(n => n.textContent)
                    .join('')
                    .trim() ||
                (el.matches('select')
                    ? el.selectedOptions[0]?.textContent
                    : el.matches('input:not([type=range]):not([type=checkbox])')
                      ? el.value
                      : '');
            if (!label || el.matches('input[type=color]')) continue;
            const st = window.getComputedStyle(el);
            let fg = pixel(st.color),
                bg = [0, 0, 0, 0];
            let hasImage = false;
            for (let parent = el; parent; parent = parent.parentElement) {
                const style = window.getComputedStyle(parent);
                if (style.backgroundImage !== 'none' && bg[3] < 1) {
                    hasImage = true;
                    break;
                }
                const back = pixel(style.backgroundColor);
                fg = over(fg, back);
                bg = over(bg, back);
                fg[3] *= Number(style.opacity);
                bg[3] *= Number(style.opacity);
            }
            if (hasImage || bg[3] < 1) continue;
            const a = luminance(fg.slice(0, 3)),
                b = luminance(bg.slice(0, 3));
            const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
            const size = parseFloat(st.fontSize);
            const needed =
                size >= 24 || (size >= 18.66 && parseInt(st.fontWeight) >= 700) ? 3 : 4.5;
            checked++;
            if (ratio < needed)
                findings.push({
                    label: label.slice(0, 55),
                    ratio: +ratio.toFixed(2),
                    class: control.getAttribute('class')?.slice(0, 135),
                });
        }
    }
    return { checked, findings };
}

// The narrow advance cells have a full-size native select offering the same action (WCAG 2.5.8).
async function verifyAdvanceControls(page, findings) {
    const equivalent = findings.filter(n => n.advanceControl);
    for (const {
        advanceControl: { name, index },
    } of equivalent) {
        const group = page.getByRole('group', { name, exact: true });
        const select = group.getByRole('combobox');
        // The Machine room re-renders this group while its fonts settle; measure the settled one.
        let size = [0, 0];
        for (let attempt = 0; attempt < 5; attempt++) {
            try {
                await select.scrollIntoViewIfNeeded({ timeout: 2000 });
                size = await select.evaluate(el => {
                    const { width, height } = el.getBoundingClientRect();
                    return [width, height];
                });
                if (size.every(px => px >= 24)) break;
            } catch (error) {
                if (attempt === 4) throw error;
            }
            await page.waitForTimeout(250);
        }
        assert(
            size.every(px => px >= 24),
            name + ' character selector: ' + size.join(' × ')
        );
        await select.selectOption({ index: index + 1 });
        assert.equal(
            await group.getByRole('button').nth(index).getAttribute('aria-pressed'),
            'true'
        );
    }
    return equivalent;
}

async function checkTabs(page) {
    for (const list of await page.getByRole('tablist').all()) {
        const tabs = list.getByRole('tab');
        const original = list.locator('[aria-selected=true]');
        const id = await original.getAttribute('id');
        await original.focus();
        for (const [key, index] of [
            ['Home', 0],
            ['ArrowRight', 1],
            ['End', (await tabs.count()) - 1],
        ]) {
            await page.keyboard.press(key);
            const selected = tabs.nth(index);
            assert.equal(await selected.getAttribute('aria-selected'), 'true');
            assert(await selected.evaluate(e => document.activeElement === e));
            const panelId = await selected.getAttribute('aria-controls');
            assert(
                await page.evaluate(
                    panel => document.getElementById(panel)?.getAttribute('role') === 'tabpanel',
                    panelId
                )
            );
        }
        await list.locator('[id="' + id + '"]').click();
    }
}

async function checkDuctus(page) {
    const buttons = page.locator('.ductus-tabs [role=radio]');
    for (const button of await buttons.all()) {
        await button.click();
        await button.hover();
        assert.equal(await button.getAttribute('aria-checked'), 'true');
        const colors = await page.evaluate(textContrast, {
            selector: '.ductus-tabs [aria-checked=true]',
        });
        assert(
            colors.checked > 0 && !colors.findings.length,
            'Selected Ductus button loses contrast on hover'
        );
        await button.press('ArrowRight');
        const focused = page.locator('.ductus-tabs :focus-visible');
        assert.equal(await focused.count(), 1);
        assert.equal(await focused.getAttribute('aria-checked'), 'true');
    }
}

async function scan(page, session, profile, room, view) {
    const row = { engine, profile, room, view };
    results.push(row);
    const forced = profile.startsWith('forced');
    if (forced)
        row.systemText = await page.evaluate(textContrast, { selector: 'body *', allText: true });
    const axe = await page.evaluate(async forcedColors => {
        const { violations, incomplete } = await window.axe.run(document, {
            runOnly: {
                type: 'tag',
                values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
            },
            // axe reads authored colors for this rule. System palettes are checked above using
            // the browser's computed foreground and composited surface for every text node.
            rules: { 'color-contrast': { enabled: !forcedColors } },
            resultTypes: ['violations', 'incomplete'],
            elementRef: true,
        });
        return {
            violations: violations.map(v => ({
                id: v.id,
                nodes: v.nodes.map(n => {
                    const el = n.element;
                    const group = el?.closest('[role=group]');
                    const advanceControl =
                        v.id === 'target-size' &&
                        el.matches('button[aria-pressed]') &&
                        group?.querySelector('select')
                            ? {
                                  name: group.getAttribute('aria-label'),
                                  index: [...group.querySelectorAll('button')].indexOf(el),
                              }
                            : undefined;
                    return { target: n.target, summary: n.failureSummary, advanceControl };
                }),
            })),
            review: incomplete.map(v => [v.id, v.nodes.length]),
        };
    }, forced);
    Object.assign(row, axe);
    if (room === 'machine') {
        const targets = row.violations.find(v => v.id === 'target-size');
        if (targets) {
            const cells = await verifyAdvanceControls(page, targets.nodes);
            row.equivalentTargets = cells.length;
            targets.nodes = targets.nodes.filter(n => !cells.includes(n));
            row.violations = row.violations.filter(v => v.nodes.length);
        }
    }
    row.overflow = await page.evaluate(() =>
        Math.max(0, document.documentElement.scrollWidth - window.innerWidth)
    );
    async function force(pseudoClasses) {
        const { root } = await session.send('DOM.getDocument', { depth: 0 });
        const { nodeIds } = await session.send('DOM.querySelectorAll', {
            nodeId: root.nodeId,
            selector: controlSelector,
        });
        await Promise.all(
            nodeIds.map(async nodeId => {
                try {
                    await session.send('CSS.forcePseudoState', {
                        nodeId,
                        forcedPseudoClasses: pseudoClasses,
                    });
                } catch (error) {
                    if (!error.message.includes('Could not find node with given id')) throw error;
                }
            })
        );
    }
    row.states = {};
    for (const [state, pseudoClasses] of Object.entries({
        rest: [],
        hover: ['hover'],
        focus: ['focus', 'focus-visible'],
        pressed: ['hover', 'active'],
    })) {
        if (pseudoClasses.length) {
            if (!session) continue;
            await force(pseudoClasses);
        }
        row.states[state] = await page.evaluate(textContrast, { selector: controlSelector });
        if (state === 'focus')
            row.focusIndicators = await page.evaluate(
                selector =>
                    Array.from(document.querySelectorAll(selector))
                        .filter(e => {
                            if (
                                !e.matches(':focus-visible') ||
                                !e.checkVisibility({
                                    opacityProperty: true,
                                    visibilityProperty: true,
                                }) ||
                                e.closest(':disabled,[aria-disabled=true],[hidden]')
                            )
                                return false;
                            const s = window.getComputedStyle(e);
                            return (
                                (s.outlineStyle === 'none' || parseFloat(s.outlineWidth) === 0) &&
                                s.boxShadow === 'none'
                            );
                        })
                        .map(e => [
                            e.tagName,
                            e.textContent.trim().slice(0, 40),
                            e.getAttribute('class'),
                        ]),
                controlSelector
            );
    }
    if (session) await force([]);
    if (process.env.A11Y_REPORT) await writeFile(process.env.A11Y_REPORT, JSON.stringify(results));
    console.log(
        profile,
        room,
        view,
        row.violations.map(v => v.id).join(','),
        'state findings',
        Object.values(row.states).reduce((n, s) => n + s.findings.length, 0),
        'overflow',
        row.overflow
    );
}

async function checkDialog(page, trigger) {
    await trigger.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog').last();
    await dialog.waitFor();
    for (const key of ['Tab', 'Shift+Tab']) {
        await page.keyboard.press(key);
        assert(
            await dialog.evaluate(el => el.contains(document.activeElement)),
            'Focus escaped the dialog'
        );
    }
    return dialog;
}

async function extraViews(page, cdp, profile, room) {
    const scanView = view => scan(page, cdp, profile, room, view);
    for (const list of await page.getByRole('tablist').all()) {
        const original = list.locator('[aria-selected=true]');
        const currentId = await original.getAttribute('id');
        for (const tab of await list.getByRole('tab').all()) {
            if ((await tab.getAttribute('id')) === currentId) continue;
            await tab.click();
            await scanView('tab-' + (await tab.innerText()).trim().split('\n').join(' '));
        }
        await list.locator('[id="' + currentId + '"]').click();
    }
    if (room === 'ductus') {
        const modes = page.locator('.ductus-tabs [role=radio]');
        for (const index of [1, 2]) {
            await modes.nth(index).click();
            await scanView(index === 1 ? 'tracing' : 'freehand');
        }
    }
    if (room === 'anatomie') {
        const explore = page.getByRole('radio', { name: /^(Explorer|Explore)/ }).first();
        await explore.focus();
        await explore.press('Space');
        assert.equal(await explore.isChecked(), true);
        await scanView('explore');
    }
    if (room === 'interface') {
        const groups = page
            .locator('main .selection-group')
            .filter({ has: page.getByRole('radio') });
        await groups.nth(1).getByRole('radio').last().click(); // Arabic
        await groups.nth(2).getByRole('radio').last().click(); // Compact
        for (const [index, name] of [
            [1, 'empty'],
            [2, 'error'],
        ]) {
            await groups.nth(3).getByRole('radio').nth(index).click();
            await scanView('interface-' + name + '-rtl');
        }
    }
    if (room === 'specimen') {
        const help = page
            .getByRole('button', {
                name: /Afficher les raccourcis clavier|Show keyboard shortcuts/,
            })
            .first();
        const dialog = await checkDialog(page, help);
        await scanView('keyboard-help');
        await page.keyboard.press('Escape');
        await dialog.waitFor({ state: 'hidden' });
        assert(
            await help.evaluate(el => el === document.activeElement),
            'Keyboard help did not restore focus'
        );
        const mobileMenu = page.getByRole('button', { name: /^(Salles|Rooms)$/ });
        if (await mobileMenu.count()) {
            const menu = await checkDialog(page, mobileMenu);
            await scanView('mobile-menu');
            await page.keyboard.press('Escape');
            await menu.waitFor({ state: 'hidden' });
            assert(
                await mobileMenu.evaluate(el => el === document.activeElement),
                'Mobile menu did not restore focus'
            );
        } else {
            const search = page.getByRole('button', { name: /^(Rechercher|Search)$/ });
            const palette = await checkDialog(page, search);
            await scanView('search');
            await page.keyboard.press('Escape');
            await palette.waitFor({ state: 'hidden' });
            assert(
                await search.evaluate(el => el === document.activeElement),
                'Search did not restore focus'
            );
        }
        if (await mobileMenu.count()) await mobileMenu.click();
        await page.locator('button[aria-controls$="-resources"]:visible').click();
        await page
            .getByRole('button', { name: /Créer sa première fonte|Create your first typeface/ })
            .click();
        const guideMode = page.locator('input[name=creation-guide-mode]').last();
        await guideMode.focus();
        await guideMode.press('Space');
        assert.equal(await guideMode.isChecked(), true);
        await scanView('creation-guide');
        await page.getByRole('button', { name: /Fermer le guide|Close guide/ }).click();
    }
}

try {
    for (const profile of (process.env.A11Y_PROFILE || Object.keys(profiles).join(',')).split(
        ','
    )) {
        const [defaultLanguage, colorScheme, width, height, mode] = profiles[profile];
        const lang = process.env.A11Y_LANG || defaultLanguage;
        const ctx = await browser.newContext({
            locale: lang,
            viewport: { width, height },
            colorScheme,
            forcedColors: profile.startsWith('forced') ? 'active' : 'none',
            reducedMotion: profile === 'light' ? 'no-preference' : 'reduce',
            hasTouch: profile === 'mobile' || profile === 'reflow',
        });
        await ctx.addInitScript(
            ({ mode }) =>
                localStorage.setItem(
                    'atelier-reading-preference-v1',
                    JSON.stringify({ version: 1, mode })
                ),
            { mode }
        );
        const page = await ctx.newPage();
        const cdp = engine === 'chromium' ? await ctx.newCDPSession(page) : null;
        if (cdp) {
            await cdp.send('DOM.enable');
            await cdp.send('CSS.enable');
        }
        for (const room of process.env.A11Y_ROOMS?.split(',') || rooms) {
            await page.goto(base + '/?lang=' + lang + '&audit=' + room + '#/' + room + '/garamond');
            await page.locator('main h1').first().waitFor();
            assert.equal(
                await page.locator('html').getAttribute('lang'),
                lang,
                'Language of the rendered course'
            );
            await page.evaluate(() => document.fonts.ready);
            await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
            await page.addStyleTag({
                content:
                    '*,*::before,*::after{transition-duration:0s!important;animation-duration:0s!important}',
            });
            if (room === 'machine') await page.locator('main [role=group] select').nth(1).waitFor();
            if (room === 'ductus') await checkDuctus(page);
            await checkTabs(page);
            const summary = page.locator('.course-contract > summary');
            await summary.focus();
            await page.keyboard.press('Enter');
            await page.locator('.course-contract[open] h2').first().waitFor();
            const sections = page.locator('.course-contract h2');
            const headings = await sections.allTextContents();
            assert.deepEqual(
                headings,
                lang === 'fr'
                    ? [
                          'Prérequis',
                          'Objectifs',
                          'Exercice',
                          'Preuve à conserver',
                          'Critères de réussite',
                          'Sources du cours',
                      ]
                    : [
                          'Prerequisites',
                          'Objectives',
                          'Exercise',
                          'Evidence to keep',
                          'Success criteria',
                          'Course sources',
                      ]
            );
            assert(
                await sections.evaluateAll(nodes =>
                    nodes.every(h => h.nextElementSibling?.textContent.trim())
                )
            );
            const progress = page.locator('.course-contract button[aria-pressed]').first();
            const wasComplete = await progress.getAttribute('aria-pressed');
            await progress.press('Space');
            assert.notEqual(await progress.getAttribute('aria-pressed'), wasComplete);
            await progress.press('Enter');
            assert.equal(await progress.getAttribute('aria-pressed'), wasComplete);
            await scan(page, cdp, profile, room, 'course');
            await summary.focus();
            await page.keyboard.press('Space');
            assert.equal(await page.locator('.course-contract[open]').count(), 0);
            await extraViews(page, cdp, profile, room);
            const workshop = page
                .getByRole('button', { name: /Ouvrir l’atelier|Open (the )?.*workshop/i })
                .last();
            if (await workshop.count()) {
                await workshop.click();
                await scan(page, cdp, profile, room, 'workshop');
            }
        }
        await ctx.close();
    }
} finally {
    await browser.close();
    if (process.env.A11Y_REPORT) await writeFile(process.env.A11Y_REPORT, JSON.stringify(results));
}
if (
    results.some(
        r =>
            r.overflow ||
            r.focusIndicators?.length ||
            r.systemText?.findings.length ||
            r.violations.length ||
            Object.values(r.states).some(s => s.findings.length)
    )
)
    process.exitCode = 1;
