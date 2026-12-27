import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = resolve(root, "tokens/tokens.json");
const tokens = JSON.parse(readFileSync(sourcePath, "utf8"));
const colorNames = Object.keys(tokens.themes.light);

const pascal = (value) => value.replace(/(^|-)(\w)/g, (_, __, letter) => letter.toUpperCase());
const snake = (value) => value.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);

/** `--prefix-name: value;` for every entry of a token group. */
const group = (prefix, values) => Object.entries(values).map(([name, value]) => `  --${prefix}-${name}: ${value};`);

function renderCss(data) {
  const { control, ...sizes } = data.size;
  const light = data.themes.light;
  const dark = data.themes.dark;
  const lines = [
    "/* Generated from tokens/tokens.json. Do not edit directly. */",
    "@theme {",
    `  --font-sans: ${data.fontSans};`,
    "",
    ...colorNames.map((name) => `  --color-${name}: ${light[name]};`),
    "",
  ];
  for (const [app, values] of Object.entries(data.apps)) {
    lines.push(`  --color-${app}: ${values.accent};`);
    if (values.partner) lines.push(`  --color-${app}-partner: ${values.partner};`);
  }
  lines.push(
    "",
    ...group("radius", data.radius),
    ...group("ease", data.ease),
    "",
    "  /* duration-*, z-* and the sizes of h-*, min-h-* and size-* */",
    ...group("transition-duration", data.duration),
    ...group("z-index", data.layer),
    ...group("spacing", sizes),
    "}",
    "",
    "/* Controls are higher on phones. */",
    ":root {",
    `  --control-height: ${control.phone};`,
    "}",
    "",
    "@media (width >= 48rem) {",
    "  :root {",
    `    --control-height: ${control.desktop};`,
    "  }",
    "}",
    "",
    "[data-theme='dark'] {",
    "  color-scheme: dark;",
    ...colorNames.map((name) => `  --color-${name}: ${dark[name]};`),
    "}",
    "",
    "/* Inline values follow data-app wherever it is placed. */",
    "@theme inline {",
    "  --color-accent: var(--app-accent, var(--color-ink));",
    "  --color-accent-hover: var(--app-accent-hover, color-mix(in srgb, var(--color-ink) 80%, var(--color-paper)));",
    "  --color-on-accent: var(--app-on-accent, var(--color-paper));",
    "  --color-accent-partner: var(--app-partner, #ffffff);",
    "  --color-accent-text: var(--app-accent-text, var(--color-ink));",
    "  --spacing-control: var(--control-height);",
    "",
    "  /* Charts: one value in the app colour, everything else in the greys of the page. */",
    ...Object.entries(data.chart).map(
      // accent-text is inline itself, so it is written out
      ([name, color]) =>
        `  --color-chart-${name}: ${color === "accent-text" ? "var(--app-accent-text, var(--color-ink))" : `var(--color-${color})`};`,
    ),
    "}",
    "",
  );
  for (const [app, values] of Object.entries(data.apps)) {
    lines.push(
      `[data-app='${app}'] {`,
      `  --app-accent: ${values.accent};`,
      // the navy of relay is too dark to get visibly darker
      `  --app-accent-hover: color-mix(in srgb, var(--app-accent) 85%, ${app === "relay" ? "white" : "black"});`,
      `  --app-on-accent: ${values.onAccent};`,
      `  --app-accent-text: ${values.accentText};`,
    );
    if (values.partner) lines.push(`  --app-partner: ${values.partner};`);
    lines.push("}", "");
    if (app !== "relay" && values.darkAccentText !== values.accentText) {
      lines.push(
        `[data-theme='dark'] [data-app='${app}'],`,
        `[data-theme='dark'][data-app='${app}'] {`,
        `  --app-accent-text: ${values.darkAccentText};`,
        "}",
        "",
      );
    }
  }
  const relay = data.apps.relay;
  lines.push(
    "/* enesoglu is the app without colour: its accent is ink, white in dark. */",
    "[data-app='enesoglu'] {",
    "  --app-accent: var(--color-ink);",
    "  --app-accent-hover: color-mix(in srgb, var(--color-ink) 80%, var(--color-paper));",
    "  --app-on-accent: var(--color-paper);",
    "  --app-accent-text: var(--color-ink);",
    "}",
    "",
    "[data-theme='dark'] [data-app='relay'],",
    "[data-theme='dark'][data-app='relay'] {",
    `  --app-accent: ${relay.darkAccent};`,
    "  --app-accent-hover: color-mix(in srgb, var(--app-accent) 85%, black);",
    `  --app-accent-text: ${relay.darkAccentText};`,
    "}",
    "",
  );
  return lines.join("\n");
}

function themeColors(data, theme) {
  const colors = { ...data.themes[theme] };
  for (const [app, values] of Object.entries(data.apps)) {
    colors[`${app}Accent`] = theme === "dark" ? values.darkAccent : values.accent;
    colors[`${app}OnAccent`] = values.onAccent;
    colors[`${app}AccentText`] = theme === "dark" ? values.darkAccentText : values.accentText;
    if (values.partner) colors[`${app}Partner`] = values.partner;
  }
  return colors;
}

function renderWpf(data, theme) {
  const colors = themeColors(data, theme);
  return [
    "<!-- Generated from tokens/tokens.json. Do not edit directly. -->",
    '<ResourceDictionary xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"',
    '                    xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml">',
    ...Object.entries(colors).flatMap(([name, value]) => [
      `  <Color x:Key="${pascal(name)}Color">${value}</Color>`,
      `  <SolidColorBrush x:Key="${pascal(name)}Brush" Color="${value}" />`,
    ]),
    '  <CornerRadius x:Key="ControlRadius">14</CornerRadius>',
    "</ResourceDictionary>",
    "",
  ].join("\n");
}

function renderAndroid(data, theme) {
  return [
    "<?xml version=\"1.0\" encoding=\"utf-8\"?>",
    "<!-- Generated from tokens/tokens.json. Do not edit directly. -->",
    "<resources>",
    ...Object.entries(themeColors(data, theme)).map(
      ([name, value]) => `  <color name="${snake(name)}">${value}</color>`,
    ),
    "</resources>",
    "",
  ].join("\n");
}

export function renderOutputs(data) {
  return {
    "tokens.css": renderCss(data),
    "native/wpf/Tokens.Light.xaml": renderWpf(data, "light"),
    "native/wpf/Tokens.Dark.xaml": renderWpf(data, "dark"),
    "native/android/values/colors.xml": renderAndroid(data, "light"),
    "native/android/values-night/colors.xml": renderAndroid(data, "dark"),
  };
}

export function writeOutputs() {
  for (const [path, contents] of Object.entries(renderOutputs(tokens))) {
    const destination = resolve(root, path);
    mkdirSync(dirname(destination), { recursive: true });
    writeFileSync(destination, contents);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeOutputs();
}
