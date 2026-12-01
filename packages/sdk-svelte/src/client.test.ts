import { createScreebClient } from "./client";

describe("createScreebClient", () => {
  it("should warn when the tag fails to load", async () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    const unhandled = jest.fn();
    process.on("unhandledRejection", unhandled);

    await createScreebClient({}).load();
    document.querySelector("script")?.dispatchEvent(new Event("error"));
    await new Promise((resolve) => setTimeout(resolve));

    process.off("unhandledRejection", unhandled);
    expect(unhandled).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("Screeb tag failed to load"),
    );
  });
});
