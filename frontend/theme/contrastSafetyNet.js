/**
 * Light-mode contrast safety net.
 *
 * Many components were written dark-first: they use classes such as `text-white`,
 * `text-slate-300` or `text-emerald-400` without a light-mode counterpart, which
 * makes text vanish on light backgrounds. This plugin remaps those *unprefixed*
 * utilities to readable shades when `html.light` is active — unless the element
 * sits on a solid colored / dark surface (buttons, gradient banners, terminal
 * mockups), where light text is intentional.
 *
 * Classes behind a `dark:` prefix are unaffected (they are different class tokens).
 * Add `keep-dark` to any container that must keep its dark styling in light mode.
 *
 * Mechanism ("space toggle"): `--sn-on` is a single space (ON) on <html class="light"> and
 * `initial` (OFF) on dark surfaces, inherited by their descendants. Each remapped class sets
 * `--snc: var(--sn-on) <readable>` and uses `color: var(--snc, <original>)`; when the toggle is
 * OFF, `--snc` is invalid and the original colour is used. This keeps the long surface list in
 * one rule instead of repeating it per class.
 */
import plugin from 'tailwindcss/plugin';
import colors from 'tailwindcss/colors';

const HUES = [
  'red', 'rose', 'pink', 'fuchsia', 'purple', 'violet', 'indigo', 'blue', 'sky',
  'cyan', 'teal', 'emerald', 'green', 'lime', 'yellow', 'amber', 'orange',
];
// Hues whose 500 shade is too light to read on white.
const LOW_CONTRAST_500 = new Set(['sky', 'cyan', 'teal', 'emerald', 'green', 'lime', 'yellow', 'amber', 'orange']);
const SOLID_SHADES = [500, 600, 700, 800, 900, 950];

// `[class~="x"]` matches the exact class token like `.x` does, but Tailwind does not treat it as a
// utility candidate, so it won't clone these rules for every variant (dark:, hover:, placeholder:…).
const cls = (name) => `[class~="${name}"]`;

const white = (alpha) => `rgb(255 255 255 / ${alpha})`;
const parseAlpha = (o) => (o.startsWith('[') ? o.slice(1, -1) : String(Number(o) / 100));

/** Surfaces on which light text is intended to stay light. */
function darkSurfaceSelectors() {
  const list = [
    cls('keep-dark'), cls('dark'), cls('btn-neon'), cls('btn-brand'), cls('bg-black'),
    cls('bg-gradient-brand'), cls('from-black'),
    // Inline gradients / solid fills (translucent rgba() glass fills are deliberately not exempt).
    '[style*="linear-gradient"]', '[style*="radial-gradient"]', '[style*="background-color"]',
    '[style*="background: #"]', '[style*="background: rgb("]',
    // Arbitrary dark fills, only when unprefixed (so `dark:bg-[#0..]` does not count).
    '[class^="bg-[#0"]', '[class*=" bg-[#0"]', '[class^="bg-[#1"]', '[class*=" bg-[#1"]',
  ];
  for (const neutral of ['slate', 'gray', 'zinc', 'neutral', 'stone']) {
    for (const s of [700, 800, 900, 950]) list.push(cls(`bg-${neutral}-${s}`), cls(`from-${neutral}-${s}`));
  }
  for (const hue of HUES) {
    // Solid fills and gradients that start from a saturated color.
    for (const s of SOLID_SHADES) list.push(cls(`bg-${hue}-${s}`), cls(`from-${hue}-${s}`));
    list.push(cls(`from-${hue}-400`));
  }
  return list.join(',');
}

export default plugin(({ addBase }) => {
  const rules = {
    'html.light': { '--sn-on': ' ' },
    [`html.light :is(${darkSurfaceSelectors()})`]: { '--sn-on': 'initial' },
  };

  // One short rule per class: readable value while the toggle is ON, original value otherwise.
  const remap = (selector, prop, varName, readable, original) => {
    rules[`html.light ${selector}`] = { [varName]: `var(--sn-on) ${readable}`, [prop]: `var(${varName}, ${original})` };
  };
  const text = (name, readable, original) => {
    remap(cls(name), 'color', '--snc', readable, original);
    remap(`${cls(`hover:${name}`)}:hover`, 'color', '--snc', readable, original);
  };

  // White / near-white text → ink
  text('text-white', colors.slate[900], '#fff');
  for (const [o, c] of [[95, 900], [90, 800], [80, 800], [70, 700], [65, 700], [60, 600], [50, 600], [40, 500], [30, 500]]) {
    text(`text-white/${o}`, colors.slate[c], white(o / 100));
  }

  // Light neutrals → readable neutrals
  for (const n of ['slate', 'gray', 'zinc', 'neutral']) {
    for (const s of [50, 100, 200]) text(`text-${n}-${s}`, colors.slate[800], colors[n][s]);
    text(`text-${n}-300`, colors.slate[700], colors[n][300]);
    text(`text-${n}-400`, colors.slate[600], colors[n][400]);
  }

  // Pastel accent text → deep accent text
  for (const hue of HUES) {
    const shades = [50, 100, 200, 300, 400, ...(LOW_CONTRAST_500.has(hue) ? [500] : [])];
    for (const s of shades) text(`text-${hue}-${s}`, colors[hue][700], colors[hue][s]);
  }

  // Translucent white fills / borders (meant for dark glass) → subtle ink tints
  for (const o of ['2', '3', '4', '5', '[0.02]', '[0.03]', '[0.04]', '[0.05]', '[0.06]']) {
    remap(cls(`bg-white/${o}`), 'background-color', '--snb', 'rgba(15, 23, 42, 0.035)', white(parseAlpha(o)));
  }
  for (const o of ['8', '10', '[0.08]']) {
    remap(cls(`bg-white/${o}`), 'background-color', '--snb', 'rgba(15, 23, 42, 0.05)', white(parseAlpha(o)));
  }
  for (const o of ['5', '8', '10', '12', '15', '20', '[0.06]', '[0.08]']) {
    remap(cls(`border-white/${o}`), 'border-color', '--snd', 'rgba(15, 23, 42, 0.1)', white(parseAlpha(o)));
  }

  rules[`html.light ${cls('divide-white/5')} > * + *`] = { borderColor: 'rgba(15, 23, 42, 0.08)' };
  rules[`html.light ${cls('divide-white/10')} > * + *`] = { borderColor: 'rgba(15, 23, 42, 0.1)' };

  // Translucent dark panels (non-overlay) → light panels
  const darkPanels = [];
  for (const n of ['slate', 'gray']) {
    for (const sh of [800, 900, 950]) {
      for (const o of ['20', '30', '40', '50', '60', '70', '80']) darkPanels.push(cls(`bg-${n}-${sh}/${o}`));
    }
  }
  rules[`html.light :is(${darkPanels.join(',')}):not(${cls('fixed')}, ${cls('absolute')}${cls('inset-0')})`] = {
    backgroundColor: 'rgba(241, 245, 249, 0.9)',
  };

  addBase(rules);
});
