import * as Screeb from "@screeb/sdk-browser";
import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";

import { ScreebProvider } from "./provider";
import { ScreebContextValues } from "./types";
import { useScreeb } from "./useScreeb";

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

describe("ScreebProvider commands", () => {
  let screeb: ScreebContextValues;
  const Consumer = () => {
    screeb = useScreeb();
    return null;
  };
  const root = createRoot(document.createElement("div"));
  const render = (props: object) =>
    flushSync(() =>
      root.render(
        React.createElement(
          ScreebProvider,
          { autoInit: true, websiteId: "website", ...props },
          React.createElement(Consumer),
        ),
      ),
    );

  beforeAll(async () => {
    render({});
    await null;
  });

  it("should keep the same commands across renders", () => {
    const { eventTrack } = screeb;

    render({ "data-render": "again" });

    expect(screeb.eventTrack).toBe(eventTrack);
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
