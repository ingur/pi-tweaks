import { CustomEditor, type ExtensionAPI, type ExtensionContext } from "@earendil-works/pi-coding-agent";

type Handler = "onSubmit" | "onEscape" | "onExtensionShortcut";
const history: string[] = [];

const sent = ({ sessionManager }: ExtensionContext) => sessionManager.getBranch().flatMap(entry => {
  if (entry.type !== "message" || entry.message.role !== "user") return [];
  const { content } = entry.message;
  return typeof content === "string" ? content : content.map(part => part.type === "text" ? part.text : "").join("");
});

// An extension can't change pi's own input box, only replace it. This one looks the same, and Up finds the same messages.
class Input extends CustomEditor {
  constructor(messages: string[], ...[tui, theme, keys]: ConstructorParameters<typeof CustomEditor>) {
    super(tui, theme, keys, { embedWorkingStatus: true });
    for (const text of messages) super.addToHistory(text);
  }

  override addToHistory(text: string) {
    history.push(text);
    super.addToHistory(text);
  }
}

export function onInput<K extends Handler>(pi: ExtensionAPI, name: K, change: (own: NonNullable<CustomEditor[K]>, ctx: ExtensionContext) => CustomEditor[K]) {
  pi.on("session_start", (_event, ctx) => {
    if (ctx.mode !== "tui") return;
    const before = ctx.ui.getEditorComponent();
    ctx.ui.setEditorComponent((...args) => {
      const editor = before?.(...args) ?? new Input([...history, ...sent(ctx)], ...args);
      let own: CustomEditor[K];
      Object.defineProperty(editor, name, { get: () => own && change(own, ctx), set: next => { own = next; } });
      return editor;
    });
  });
}
