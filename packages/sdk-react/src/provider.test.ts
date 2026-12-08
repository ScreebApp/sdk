import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";

import { ScreebProvider } from "./provider";

describe("ScreebProvider", () => {
  it("should warn when the tag fails to load", async () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    const unhandled = jest.fn();
    process.on("unhandledRejection", unhandled);

    flushSync(() =>
      createRoot(document.createElement("div")).render(
        React.createElement(ScreebProvider),
      ),
    );
    document.querySelector("script")?.dispatchEvent(new Event("error"));
    await new Promise((resolve) => setTimeout(resolve));

    process.off("unhandledRejection", unhandled);
    expect(unhandled).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("Screeb tag failed to load"),
    );
  });
});
