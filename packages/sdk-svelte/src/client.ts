import * as Screeb from "@screeb/sdk-browser";

import CONSTANTS from "./constants";
import * as logger from "./logger";
import { ScreebClient, ScreebConfig } from "./types";

const COMMANDS = [
  "debug",
  "eventTrack",
  "identity",
  "identityGet",
  "identityGroupAssign",
  "identityGroupUnassign",
  "identityProperties",
  "identityReset",
  "messageClose",
  "messageStart",
  "pause",
  "resume",
  "sessionReplayStart",
  "sessionReplayStop",
  "setAnonymousId",
  "setColorScheme",
  "surveyClose",
  "surveyStart",
  "targetingDebug",
] as const;

export const createScreebClient = (config: ScreebConfig): ScreebClient => {
  let isInitialized = false;

  const ensureScreeb = async function <T extends () => ReturnType<T>>(
    functionName: string,
    callback: T,
    onlyLoaded = false,
  ): Promise<ReturnType<T>> {
    const shouldLoad = config.shouldLoad ?? true;
    if (!Screeb.isLoaded() && !shouldLoad) {
      const message =
        "Screeb instance is not loaded because `shouldLoad` is set to `false` in the Svelte provider";
      logger.warn(message);
      return Promise.reject(message);
    }

    if (!isInitialized && !onlyLoaded) {
      const message = [
        `"${functionName}" was called but Screeb has not been initialized yet. `,
        `Please call 'init' before calling '${functionName}' or `,
        "set 'autoInit' to true in the Svelte provider config.",
      ].join("");
      logger.warn(message);
      return Promise.reject(message);
    }

    return Promise.resolve(callback());
  };

  const init = async (
    websiteId: string,
    userId?: string,
    userProperties?: Screeb.PropertyRecord,
    hooks?: Screeb.HooksInit,
    language?: string,
    colorScheme?: Screeb.ScreebColorScheme,
  ) => {
    await ensureScreeb(
      "init",
      () => {
        if (!isInitialized) {
          Screeb.init(
            websiteId,
            userId,
            userProperties,
            hooks,
            language,
            undefined,
            colorScheme,
          );
          isInitialized = true;
        }
      },
      true,
    );
  };

  const load = async (options?: Screeb.ScreebOptions) => {
    if (!Screeb.isLoaded()) {
      Screeb.load({
        sdkName: "sdk-svelte",
        sdkVersion: CONSTANTS.version,
        ...options,
      }).catch(() =>
        logger.warn(
          "Screeb tag failed to load, it may be blocked by an ad blocker.",
        ),
      );
    }

    if (config.autoInit && !isInitialized) {
      if (config.websiteId) {
        await init(
          config.websiteId,
          config.userId,
          config.userProperties,
          config.hooks,
          config.language,
          config.colorScheme,
        );
      } else {
        logger.warn(
          "autoInit is set to true, but no websiteId have been provided.",
        );
      }
    }
  };

  const close = async () => {
    if (Screeb.isLoaded()) {
      await Screeb.close();
      isInitialized = false;
    }
  };

  return {
    ScreebId: Screeb.ScreebId,
    ScreebMaskText: Screeb.ScreebMaskText,
    ScreebNoCapture: Screeb.ScreebNoCapture,
    close,
    init,
    load,
    ...(Object.fromEntries(
      COMMANDS.map((name) => [
        name,
        (...args: unknown[]) =>
          ensureScreeb(name, () =>
            (Screeb[name] as (...args: unknown[]) => unknown)(...args),
          ),
      ]),
    ) as Pick<ScreebClient, (typeof COMMANDS)[number]>),
  };
};
