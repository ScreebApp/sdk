import { TestBed } from "@angular/core/testing";

import { ScreebModule } from "./screeb.module";

const TAG_URL = "/screeb-test-tag.js";

describe("ScreebModule", () => {
  afterEach(() => {
    document
      .querySelectorAll(`script[src$="${TAG_URL}"]`)
      .forEach((script) => script.remove());
    delete (window as { $screeb?: unknown }).$screeb;
    delete (window as { ScreebConfig?: unknown }).ScreebConfig;
    TestBed.resetTestingModule();
  });

  it("should load the tag with the forRoot options", () => {
    TestBed.configureTestingModule({
      imports: [
        ScreebModule.forRoot({
          options: {
            endpoints: { rpc: "https://rpc.example.test" },
            screebEndpoint: TAG_URL,
          },
        }),
      ],
    });
    TestBed.inject(ScreebModule);

    expect(document.querySelector(`script[src$="${TAG_URL}"]`)).not.toBeNull();
    expect((window as { ScreebConfig?: unknown }).ScreebConfig).toEqual({
      endpoints: { rpc: "https://rpc.example.test" },
    });
  });

  it("should warn when the tag fails to load", async () => {
    const warn = spyOn(console, "warn");
    TestBed.configureTestingModule({
      imports: [ScreebModule.forRoot({ options: { screebEndpoint: TAG_URL } })],
    });
    TestBed.inject(ScreebModule);

    document
      .querySelector(`script[src$="${TAG_URL}"]`)
      ?.dispatchEvent(new Event("error"));
    await new Promise((resolve) => setTimeout(resolve));

    expect(warn).toHaveBeenCalledWith(
      jasmine.stringContaining("Screeb tag failed to load")
    );
  });
});
