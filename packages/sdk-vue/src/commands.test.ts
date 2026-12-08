import * as Screeb from "@screeb/sdk-browser";
import { createApp } from "vue";

import { useScreeb } from "./composable";
import { ScreebPlugin } from "./plugin";
import { ScreebContextValues } from "./types";

const COMMANDS: [string, unknown[]][] = [
  ["debug", []],
  ["eventTrack", ["event", { plan: "pro" }]],
  ["identity", ["user", { plan: "pro" }]],
  ["identityGet", []],
  ["identityGroupAssign", ["group", "type", { plan: "pro" }]],
  ["identityGroupUnassign", ["group", "type"]],
  ["identityProperties", [{ plan: "pro" }]],
  ["identityReset", []],
  ["messageClose", []],
  ["messageStart", ["message"]],
  ["messageStart", ["message", false, { plan: "pro" }, {}, "fr"]],
  ["sessionReplayStart", []],
  ["sessionReplayStop", []],
  ["setAnonymousId", ["anonymous"]],
  ["setColorScheme", ["dark"]],
  ["surveyClose", []],
  ["surveyStart", ["survey"]],
  [
    "surveyStart",
    ["survey", "distribution", false, { plan: "pro" }, {}, "fr", "#id"],
  ],
  ["targetingDebug", []],
];

type Command = (...args: unknown[]) => unknown;

const lastQueuedArgs = () =>
  (window as unknown as { $screeb: { q: { args: unknown[] }[] } }).$screeb.q.at(
    -1,
  )?.args;

describe("ScreebPlugin commands", () => {
  let screeb: ScreebContextValues;

  beforeAll(async () => {
    createApp({
      render: () => null,
      setup: () => {
        screeb = useScreeb();
      },
    })
      .use(ScreebPlugin, { autoInit: true, websiteId: "website" })
      .mount(document.createElement("div"));
    await null;
  });

  it.each(COMMANDS)(
    "should forward %s to the browser sdk",
    async (name, args) => {
      void (screeb as unknown as Record<string, Command>)[name](...args);
      await null;
      const forwarded = lastQueuedArgs();

      void (Screeb as unknown as Record<string, Command>)[name](...args);

      expect(forwarded).toEqual(lastQueuedArgs());
    },
  );
});
