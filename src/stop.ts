import { type ExtensionAPI, keyText } from "@earendil-works/pi-coding-agent";
import { onInput } from "./shared/input.ts";

export default function (pi: ExtensionAPI) {
  let pressed: NodeJS.Timeout | undefined;

  onInput(pi, "onEscape", (escape, ctx) => () => {
    const reset = () => {
      clearTimeout(pressed);
      pressed = undefined;
      ctx.ui.setWorkingMessage();
    };
    if (pressed || !ctx.signal) {
      reset();
      return escape();
    }
    pressed = setTimeout(reset, 2000);
    ctx.ui.setWorkingMessage(`Press ${keyText("app.interrupt")} again to stop`);
  });

  pi.on("session_shutdown", () => clearTimeout(pressed));
}
