/** Colours of the light theme. */
const lightColors = {
  "paper": "#F3F5F8",
  "sheet": "#FFFFFF",
  "carbon": "#1B2340",
  "graphite": "#535B70",
  "rule": "rgba(27, 35, 64, .14)",
  "canary": "#E9C53A",
  "canary-wash": "#FBF1C6",
  "rose": "#DE7F9C",
  "rose-wash": "#F9DDE5",
  "stamp": "#5B3FC4",
  "stamp-wash": "#ECE7FB",
  "on-stamp": "#FFFFFF",
  "danger": "#B42E3A"
} as const;

/** Colours of the dark theme, under the same names. */
const darkColors = {
  "paper": "#0F1528",
  "sheet": "#171F37",
  "carbon": "#E7EAF3",
  "graphite": "#A2A9BD",
  "rule": "rgba(231, 234, 243, .14)",
  "canary": "#D7B53A",
  "canary-wash": "#3A331C",
  "rose": "#D07E97",
  "rose-wash": "#3D2432",
  "stamp": "#A894FF",
  "stamp-wash": "#2A2450",
  "on-stamp": "#0F1528",
  "danger": "#F07A84"
} as const;

/** Values that both themes share; status roles refer to theme colours by name. Declared last, because the published type lists members in this order. */
const shared = {
  "status-open-fg": "var(--pm-carbon)",
  "status-open-bg": "var(--pm-sheet)",
  "status-open-border": "var(--pm-carbon)",
  "status-in_progress-fg": "var(--pm-carbon)",
  "status-in_progress-bg": "var(--pm-canary-wash)",
  "status-in_progress-border": "var(--pm-canary)",
  "status-blocked-fg": "var(--pm-carbon)",
  "status-blocked-bg": "var(--pm-rose-wash)",
  "status-blocked-border": "var(--pm-rose)",
  "status-closed-fg": "var(--pm-stamp)",
  "status-closed-bg": "var(--pm-sheet)",
  "status-closed-border": "var(--pm-stamp)",
  "status-canceled-fg": "var(--pm-graphite)",
  "status-canceled-bg": "transparent",
  "status-canceled-border": "var(--pm-rule)",
  "font-display": "\"Archivo\", \"Archivo Fallback\", \"Arial Narrow\", \"Helvetica Neue\", Arial, sans-serif",
  "font-caption": "\"Archivo\", \"Archivo Fallback\", \"Arial Narrow\", \"Helvetica Neue\", Arial, sans-serif",
  "font-body": "\"Public Sans\", \"Public Sans Fallback\", \"Segoe UI\", system-ui, -apple-system, sans-serif",
  "font-mono": "\"Martian Mono\", \"Martian Mono Fallback\", \"JetBrains Mono\", ui-monospace, \"SFMono-Regular\", Menlo, monospace",
  "step--1": ".82rem",
  "step-0": "1rem",
  "step-1": "1.2rem",
  "step-2": "1.6rem",
  "step-3": "2.3rem",
  "step-4": "clamp(2.4rem, 6vw, 4.1rem)",
  "radius": "6px",
  "radius-sm": "3px",
  "focus": "2px solid var(--pm-stamp)",
  "focus-offset": "3px",
  "ease": "cubic-bezier(.2, .7, .2, 1)",
  "dur": ".7s"
} as const;

/** Triplicate values, keyed by the contract suffix after --pm-. CSS references remain references. */
export const tokens = {
  "light": { ...lightColors, ...shared },
  "dark": { ...darkColors, ...shared }
} as const;

/** A token name shared by both themes. */
export type TokenName = keyof typeof tokens.light;
/** The two supported explicit colour themes. */
export type Theme = keyof typeof tokens;

/** Return a typed custom-property reference, accepting a suffix or a full contract name. */
export function cssVar(name: TokenName | `--pm-${TokenName}`): string {
  const suffix = name.startsWith('--pm-') ? name.slice(5) : name;
  if (!Object.hasOwn(tokens.light, suffix)) throw new TypeError('Unknown pm token');
  return `var(--pm-${suffix})`;
}
