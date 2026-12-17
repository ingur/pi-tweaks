import assert from "node:assert/strict";
import { test } from "node:test";
import { CombinedAutocompleteProvider } from "@earendil-works/pi-tui";
import { resolve, suggest } from "../src/aliases.ts";

test("only a command that is an alias becomes another one", () => {
  assert.equal(resolve("/clear"), "/new");
  assert.equal(resolve("/effort high"), "/thinking high");
  for (const text of ["/effortless", "/constructor", "/model opus", "what does /effort do?"]) assert.equal(resolve(text), text);
});

test("an alias is suggested like the real command, and never before another one that is half typed", async () => {
  const levels = ["low", "high"].map(value => ({ value, label: value }));
  const own = new CombinedAutocompleteProvider([
    { name: "new", description: "Start a new session" }, { name: "clone" }, { name: "quit", description: "Quit pi" }, { name: "export" }, { name: "skill:exit-codes" },
    { name: "thinking", description: "Set thinking level", argumentHint: "<level>", getArgumentCompletions: typed => levels.filter(({ value }) => value.startsWith(typed)) },
  ], "/");
  const all = async (text: string) => await suggest(own)([text], 0, text.length, { signal: new AbortController().signal });
  const names = async (text: string) => (await all(text))?.items.map(({ value }) => value);
  assert.deepEqual(await names("/cl"), ["clone", "clear"]);
  assert.deepEqual(await names("/exit"), ["exit", "skill:exit-codes"]);
  assert.deepEqual(await all("/eff"), { prefix: "/eff", items: [{ value: "effort", label: "effort", description: "<level> — Set thinking level" }] });
  assert.deepEqual(await all("/effort h"), { prefix: "h", items: [levels[1]] });
  assert.equal(await all("/nothing"), null);
});
