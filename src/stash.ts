import { type ExtensionAPI, type ExtensionContext, rawKeyHint } from "@earendil-works/pi-coding-agent";
import { matchesKey, TruncatedText } from "@earendil-works/pi-tui";
import { onInput } from "./shared/input.ts";

const KEY = "ctrl+s";
let aside = "";

const show = ({ ui }: ExtensionContext) => {
  const text = aside.replace(/\s+/g, " ").trim();
  ui.setWidget("stash", text ? () => new TruncatedText(rawKeyHint(KEY, text), 1) : undefined);
};

export default function (pi: ExtensionAPI) {
  onInput(pi, "onExtensionShortcut", (shortcut, ctx) => key => {
    if (!matchesKey(key, KEY)) return shortcut(key);
    const text = ctx.ui.getEditorText();
    ctx.ui.setEditorText(aside);
    aside = text;
    show(ctx);
    return true;
  });
  pi.on("session_start", (_event, ctx) => show(ctx));
}
