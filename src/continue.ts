import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

export default function (pi: ExtensionAPI) {
  pi.on("input", ({ source, text }, ctx) => {
    if (source !== "interactive" || text.trim() !== ".") return;
    const started = ctx.sessionManager.getBranch().some(({ type }) => type === "message");
    if (started && ctx.isIdle()) pi.sendMessage({ customType: "continue", content: "Continue where you left off.", display: false }, { triggerTurn: true });
    return { action: "handled" };
  });
}
