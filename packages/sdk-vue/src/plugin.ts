import * as Screeb from "@screeb/sdk-browser";
import { App, InjectionKey, Plugin, reactive, watch } from "vue";

import CONSTANTS from "./constants";
import * as logger from "./logger";
import {
  CloseFunction,
  InitFunction,
  LoadFunction,
  ScreebConfig,
  ScreebContextValues,
} from "./types";
import { isSSR } from "./utils";

export const SCREEB_PLUGIN_KEY: InjectionKey<ScreebContextValues> =
  Symbol("screeb");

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

let isInitialized = false;

export const ScreebPlugin: Plugin = {
  install(app: App, config: ScreebConfig) {
    const reactiveConfig = reactive(config);

    const ensureScreeb = async function <T extends () => ReturnType<T>>(
      functionName: string,
      callback: T,
      onlyLoaded = false,
    ): Promise<ReturnType<T>> {
      const shouldLoad = reactiveConfig.shouldLoad ?? true;
      if (!Screeb.isLoaded() && !shouldLoad) {
        const message =
          "Screeb instance is not loaded because `shouldLoad` is set to `false` in `ScreebPlugin`";
        logger.warn(message);
        return Promise.reject(message);
      }
      if (!isInitialized && !onlyLoaded) {
        const message = [
          `"${functionName}" was called but Screeb has not been initialized yet. `,
          `Please call 'init' before calling '${functionName}' or `,
          "set 'autoInit' to true in the ScreebPlugin config.",
        ].join("");
        logger.warn(message);
        return Promise.reject(message);
      }
      return Promise.resolve(callback());
    };

    const close: CloseFunction = async () => {
      if (Screeb.isLoaded()) {
        await Screeb.close();
        isInitialized = false;
      }
    };

    const init: InitFunction = async (
      websiteId: string,
      userId?: string,
      userProperties?: Screeb.PropertyRecord,
      hooks?: Screeb.HooksInit,
      language?: string,
      spaNavigationHandler?: Screeb.SpaNavigationHandler,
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
              spaNavigationHandler,
              colorScheme,
            );
            isInitialized = true;
          }
        },
        true,
      );
    };

    const load: LoadFunction = async (options?: Screeb.ScreebOptions) => {
      if (!Screeb.isLoaded()) {
        Screeb.load({
          sdkName: "sdk-vue",
          sdkVersion: CONSTANTS.version,
          ...options,
        }).catch(() =>
          logger.warn(
            "Screeb tag failed to load, it may be blocked by an ad blocker.",
          ),
        );

        if (reactiveConfig.autoInit ?? false) {
          if (reactiveConfig.websiteId) {
            await init(
              reactiveConfig.websiteId,
              reactiveConfig.userId,
              reactiveConfig.userProperties,
              reactiveConfig.hooks,
              reactiveConfig.language,
              reactiveConfig.spaNavigationHandler,
              reactiveConfig.colorScheme,
            );
          } else {
            logger.warn(
              "autoInit is set to true, but no websiteId have been provided.",
            );
          }
        }
      }
    };

    watch(
      () => reactiveConfig.userId,
      (newId, oldId) => {
        if (!isInitialized) return;
        if (newId === oldId) return;
        if (newId) {
          Screeb.identity(newId);
        } else {
          Screeb.identityReset();
        }
      },
    );

    const context: ScreebContextValues = {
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
      ) as Pick<ScreebContextValues, (typeof COMMANDS)[number]>),
    };

    app.provide(SCREEB_PLUGIN_KEY, context);

    if (!isSSR && (reactiveConfig.shouldLoad ?? true)) {
      load(reactiveConfig.options);
    }
  },
};
