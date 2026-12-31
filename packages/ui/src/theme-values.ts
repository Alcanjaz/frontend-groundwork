import css from "./styles/theme.css?raw";

export type Mode = "light" | "dark";

/** The value of every variable that theme.css gives a mode, such as "--card". */
function readValues(mode: Mode) {
  const selectors = mode === "dark" ? [":root", ".dark"] : [":root"];
  const values = new Map<string, string>();
  const rules = css.replaceAll(/\/\*[^]*?\*\//g, "").matchAll(/([^;{}]+)\{([^{}]*)\}/g);
  for (const [, selector = "", body = ""] of rules) {
    if (!selector.split(",").some((part) => selectors.includes(part.trim()))) continue;
    for (const [, name = "", value = ""] of body.matchAll(/(--[\w-]+):([^;]+);/g)) {
      values.set(name, value.trim());
    }
  }
  return values;
}

/**
 * Puts the colours that are the same in a mode together, in the order of the list. It reads the theme's
 * file and not the page, so the server and the browser get the same answer.
 */
export function groupByColour<Colour extends { name: string }>(colours: Colour[], mode: Mode) {
  const values = readValues(mode);
  const valueOf = (name: string): string => {
    const value = values.get(name);
    const [, other] = value?.match(/^var\((--[\w-]+)\)$/) ?? [];
    return other ? valueOf(other) : (value ?? name);
  };
  return [...Map.groupBy(colours, ({ name }) => valueOf(`--${name}`)).values()];
}
