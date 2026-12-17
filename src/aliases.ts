import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import type { AutocompleteProvider } from "@earendil-works/pi-tui";
import { onInput } from "./shared/input.ts";

const ALIASES: Record<string, string> = { clear: "new", effort: "thinking", exit: "quit" };

export const resolve = (text: string) => text.replace(/^\/(\S+)/, (typed, name) => Object.hasOwn(ALIASES, name) ? `/${ALIASES[name]}` : typed);

// An alias is suggested with everything pi says about the real command.
export const suggest = (own: AutocompleteProvider): AutocompleteProvider["getSuggestions"] => async (lines, line, col, options) => {
  const typed = lines[line].slice(0, col), name = /^\/(\S+)$/.exec(typed)?.[1];
  if (!name || options.force) {
    const real = resolve(typed);
    return own.getSuggestions(lines.with(line, real + lines[line].slice(col)), line, real.length, options);
  }
  const items = (await own.getSuggestions(lines, line, col, options))?.items ?? [];
  for (const [alias, of] of Object.entries(ALIASES).filter(([alias]) => alias.startsWith(name))) {
    const real = (await own.getSuggestions([`/${of}`], 0, of.length + 1, options))?.items.find(({ value }) => value === of);
    items[alias === name ? "unshift" : "push"]({ ...real, value: alias, label: alias });
  }
  return items.length ? { prefix: typed, items } : null;
};

export default function (pi: ExtensionAPI) {
  onInput(pi, "onSubmit", submit => text => submit(resolve(text)));
  pi.on("session_start", (_event, { ui }) => ui.addAutocompleteProvider(own => Object.assign(Object.create(own), { getSuggestions: suggest(own) })));
}
