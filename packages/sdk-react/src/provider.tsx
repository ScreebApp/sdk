import * as Screeb from "@screeb/sdk-browser";
import * as React from "react";

import ScreebContext from "./context";
import * as logger from "./logger";
import { ScreebContextValues, ScreebProviderProps } from "./types";
import { isSSR } from "./utils";

export const CONSTANTS = { version: "0.0.0-dev" };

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
  "sessionReplayStart",
  "sessionReplayStop",
  "surveyClose",
  "surveyStart",
  "targetingDebug",
] as const;

let isInitialized = false;

export const ScreebProvider: React.FC<
  React.PropsWithChildren<ScreebProviderProps>
> = ({
  websiteId,
  userId,
  userProperties,
  hooks,
  language,
  spaNavigationHandler,
  children,
  shouldLoad = !isSSR,
  autoInit = false,
  options,
  ...rest
}) => {
  const isLoaded = React.useRef(Screeb.isLoaded());
  const currentUserId = React.useRef(userId);

  // Allow data-x attributes, see https://github.com/devrnt/react-use-screeb/issues/478
  const invalidPropKeys = Object.keys(rest).filter(
    (key) => !key.startsWith("data-"),
  );

  if (invalidPropKeys.length > 0) {
    logger.log(
      "warn",
      [
        "some invalid props were passed to ScreebProvider. ",
        `Please check following props: ${invalidPropKeys.join(", ")}.`,
      ].join(""),
    );
  }

  const ensureScreeb = React.useCallback(
    async function <T extends (...args: unknown[]) => ReturnType<T>>(
      functionName: string,
      callback: T,
      onlyLoaded = false,
    ): Promise<ReturnType<T>> {
      if (!Screeb.isLoaded() && !shouldLoad) {
        const message =
          "Screeb instance is not loaded because `shouldLoad` is set to `false` in `ScreebProvider`";

        logger.log("warn", message);

        return Promise.reject(message);
      }
      if (!isInitialized && !onlyLoaded) {
        const message = [
          `"${functionName}" was called but Screeb has not been initialized yet. `,
          `Please call 'init' before calling '${functionName}' or `,
          "set 'autoInit' to true in the ScreebProvider.",
        ].join("");

        logger.log("warn", message);

        return Promise.reject(message);
      }
      return Promise.resolve(callback());
    },
    [shouldLoad],
  );

  const close = React.useCallback(async () => {
    if (isLoaded.current) {
      await Screeb.close();

      isLoaded.current = false;
      isInitialized = false;
    }
  }, [isLoaded.current, isInitialized]);

  const init = React.useCallback(
    async (
      websiteId: string,
      userId?: string,
      userProperties?: Screeb.PropertyRecord,
      hooks?: Screeb.HooksInit,
      language?: string,
      spaNavigationHandler?: Screeb.SpaNavigationHandler,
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
            );

            isInitialized = true;
            isLoaded.current = true;
          }
        },
        true,
      );
    },
    [ensureScreeb, websiteId, shouldLoad],
  );

  const load = React.useCallback(
    async (options?: Screeb.ScreebOptions) => {
      if (!isLoaded.current) {
        Screeb.load({
          sdkName: "sdk-react",
          sdkVersion: CONSTANTS.version,
          ...options,
        }).catch(() =>
          logger.log(
            "warn",
            "Screeb tag failed to load, it may be blocked by an ad blocker.",
          ),
        );

        isLoaded.current = true;

        if (autoInit) {
          if (websiteId) {
            await init(
              websiteId,
              userId,
              userProperties,
              hooks,
              language,
              spaNavigationHandler,
            );
          } else {
            logger.log(
              "warn",
              "autoInit is set to true, but no websiteId have been provided.",
            );
          }
        }
      }
    },
    [isLoaded.current, autoInit],
  );

  const commands = React.useMemo(
    () =>
      Object.fromEntries(
        COMMANDS.map((name) => [
          name,
          (...args: unknown[]) =>
            ensureScreeb(name, () =>
              (Screeb[name] as (...args: unknown[]) => unknown)(...args),
            ),
        ]),
      ) as Pick<ScreebContextValues, (typeof COMMANDS)[number]>,
    [ensureScreeb],
  );

  React.useEffect(() => {
    if (!isInitialized) {
      return;
    }

    if (currentUserId.current === userId) {
      return;
    }

    if (userId) {
      Screeb.identity(userId);
      currentUserId.current = userId;
      return;
    }

    Screeb.identityReset();
    currentUserId.current = userId;
  }, [userId]);

  const providerValue = React.useMemo<ScreebContextValues>(
    () => ({
      ScreebId: Screeb.ScreebId,
      ScreebMaskText: Screeb.ScreebMaskText,
      ScreebNoCapture: Screeb.ScreebNoCapture,
      close,
      init,
      load,
      ...commands,
    }),
    [close, commands, init, load],
  );

  if (!isSSR && shouldLoad) {
    load(options);
  }

  return (
    <ScreebContext.Provider value={providerValue}>
      {children}
    </ScreebContext.Provider>
  );
};

export const useScreebContext = () => {
  const context = React.useContext(ScreebContext);

  if (context === undefined) {
    // eslint-disable-next-line no-console
    console.warn("`useScreeb` must be used within `ScreebProvider`.");
  }

  return context as ScreebContextValues;
};
