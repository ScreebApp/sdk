import { HooksInit, HooksMessageStart, HooksSurveyStart } from "./hooks.types";
import {
  PropertyRecord,
  ScreebColorScheme,
  ScreebEndpoints,
  ScreebFunction,
  ScreebIdentityGetReturn,
  ScreebObject,
  ScreebOptions,
  SpaNavigationHandler,
} from "./types";

export * from "./types";
export * from "./hooks.types";

declare const window: Window & {
  $screeb?: ScreebObject;
  ScreebConfig?: { platform?: string; endpoints?: ScreebEndpoints };
};

const SCREEB_TAG_ENDPOINT = "https://t.screeb.app/tag.js";
const CONSTANTS = { version: "0.0.0-dev" };

let _window = typeof window === "undefined" ? undefined : window;

const callScreebCommand: ScreebFunction = (...args) => {
  if (_window?.$screeb) {
    return _window.$screeb.apply(_window.$screeb, args);
  }

  return Promise.reject(
    "[Screeb] Screeb.load() must be called before any other function.",
  );
};

/**
 * Appends Screeb tag into your dom.
 *
 * @param options Screeb module options.
 * @param options.window If you're running Screeb tag in an iframe, please set the inner window here.
 * @param options.screebEndpoint Please don't do this.
 * @param options.endpoints Override Screeb's collector URLs to route traffic through your own
 * domain (custom domains / AdBlocker bypass). Only the endpoints you provide are overridden.
 *
 * @example
 * ```ts
 * import * as Screeb from "@screeb/sdk-browser";
 *
 * Screeb.load();
 * ```
 */
export const load = (options: ScreebOptions = {}) =>
  new Promise<undefined>((resolve, reject) => {
    const w: NonNullable<typeof _window> = options.window ?? window;
    _window = w;

    const scriptElement = document.createElement("script");

    scriptElement.async = true;
    scriptElement.src = options.screebEndpoint ?? SCREEB_TAG_ENDPOINT;

    scriptElement.addEventListener("load", () => resolve(undefined));
    scriptElement.addEventListener("error", reject);

    if (options.platform || options.endpoints) {
      w.ScreebConfig = {
        ...(options.platform ? { platform: options.platform } : {}),
        ...(options.endpoints ? { endpoints: options.endpoints } : {}),
      };
    }

    // The tag replaces this stub on boot and drains its queue.
    w.$screeb ??= (...args) =>
      new Promise((ok, ko) => {
        ((w.$screeb as ScreebObject).q ??= []).push({ args, ko, ok, v: 1 });
      });

    w.document.head.appendChild(scriptElement);

    callScreebCommand("client.internal.web", {
      secondary_sdk_name: options.sdkName ?? "sdk-browser",
      secondary_sdk_version: options.sdkVersion ?? CONSTANTS.version,
    });
  });

/**
 * Initializes Screeb tag.
 *
 * @param websiteId Your website/channel id.
 * @param userId The unique identifier of your user.
 * @param userProperties The properties of your user.
 * ```text Requirements:
 *   - Property names must be limited to 128 characters
 *   - No more than 1000 attributes
 *   - Supported types for values: string, number, boolean and Date
 * ```
 * @param hooks Hooks to be called when SDK is ready or a survey is showed, started, completed, hidden
 * or when a question is replied.
 *
 * @param language Force a specific language for the tag. eg: 'en'. default: browser language.
 *
 * @param spaNavigationHandler Optional handler for the `in-page-spa` "Navigate to URL"
 * target. Runs in your page so your SPA router can navigate without a full reload. Only
 * needed for custom routers that don't resync on `popstate` (React Router / Vue Router /
 * Angular Router work out of the box). May be async so `onButtonNavigateCompleted` awaits it.
 *
 * @param colorScheme Color scheme of the surveys and messages: "light", "dark" or "auto".
 * default: "auto" (follows the page markers, then the device setting).
 *
 * @example
 * ```ts
 * import * as Screeb from "@screeb/sdk-browser";
 *
 * Screeb.init(
 *   "<your-website-id>",
 *   "<your-user-id>",
 *   {
 *     firstname: '<user-firstname>',
 *     lastname: '<user-lastname>',
 *     plan: '<user-plan>',
 *     last_seen_at: new Date(),
 *     authenticated: true
 *   },
 *   {
 *     version: "1.0.0",
 *     onReady: (payload) =>  console.log("Screeb SDK is ready!", payload),
 *     onButtonNavigateStarted: (payload) => console.log("Button navigate started", payload),
 *     onButtonNavigateCompleted: (payload) => console.log("Button navigate completed", payload),
 *   },
 *   "en"
 * );
 * ```
 */
export const init = (
  websiteId: string,
  userId?: string,
  userProperties?: PropertyRecord,
  hooks?: HooksInit,
  language?: string,
  spaNavigationHandler?: SpaNavigationHandler,
  colorScheme?: ScreebColorScheme,
) => {
  let identityObject:
    | {
        hooks?: HooksInit;
        identity?: { id?: string; properties?: PropertyRecord };
        language?: string;
        spaNavigationHandler?: SpaNavigationHandler;
        colorScheme?: ScreebColorScheme;
      }
    | undefined;

  if (userId || userProperties) {
    identityObject = {
      identity: {
        id: userId,
        properties: userProperties,
      },
    };
  }

  if (hooks) {
    identityObject = { ...identityObject, hooks };
  }

  if (language) {
    identityObject = { ...identityObject, language };
  }

  if (spaNavigationHandler) {
    identityObject = { ...identityObject, spaNavigationHandler };
  }

  if (colorScheme) {
    identityObject = { ...identityObject, colorScheme };
  }

  return callScreebCommand("init", websiteId, identityObject);
};

/**
 * Checks if Screeb tag has been loaded.
 *
 * @example
 * ```ts
 * import * as Screeb from "@screeb/sdk-browser";
 *
 * console.log(Screeb.isLoaded()); // false
 * Screeb.load();
 * console.log(Screeb.isLoaded()); // true
 * ```
 */
export const isLoaded = () =>
  _window?.$screeb && typeof _window.$screeb === "function";

/**
 * Shutdowns current Screeb session.
 *
 * @example
 * ```ts
 * import * as Screeb from "@screeb/sdk-browser";
 *
 * Screeb.close();
 * ```
 */
export const close = () => callScreebCommand("close");

/**
 * Suspends Screeb (hides what is on screen, stops targeting and session replay)
 * until resume, without ending surveys in progress. Starting a survey or message fails meanwhile.
 *
 * @example
 * ```ts
 * import * as Screeb from "@screeb/sdk-browser";
 *
 * Screeb.pause();
 * ```
 */
export const pause = () => callScreebCommand("pause");

/**
 * Resumes Screeb after pause: surveys hidden by the pause show again if their targeting still passes.
 *
 * @example
 * ```ts
 * import * as Screeb from "@screeb/sdk-browser";
 *
 * Screeb.resume();
 * ```
 */
export const resume = () => callScreebCommand("resume");

/**
 * Prints the actual state information of Screeb tag.
 *
 * @example
 * ```ts
 * import * as Screeb from "@screeb/sdk-browser";
 *
 * Screeb.debug();
 * // ******************* SCREEB SESSION DEBUG *********************
 * // Screeb channel id: <UUID>
 * // Screeb channel type: widget
 * // Screeb respondent id: <UUID>
 * // Screeb survey id: none
 * // Screeb response id: none
 * //
 * // Screeb current session start: Thu May 04 2023 16:53:49 GMT+0200 (Central European Summer Time)
 * // Screeb current session last activity: Thu May 04 2023 17:41:30 GMT+0200 (Central European Summer Time)
 * //
 * // Screeb targeting engine status: disabled
 * // Screeb targeting engine: 3 surveys
 * //
 * // Detected platform: desktop
 * // Detected locale: en-GB
 * // Detected timezone: -120
 * // **************************************************************
 * ```
 */
export const debug = () => callScreebCommand("debug");

/**
 * Tracks a user event.
 *
 * @param eventName The event name.
 * @param eventProperties The properties of your event.
 * ```text Requirements:
 *   - Property names must be limited to 128 characters
 *   - No more than 1000 attributes
 *   - Supported types for values: string, number, boolean and Date.
 * ```
 *
 * @example
 * ```ts
 * import * as Screeb from "@screeb/sdk-browser";
 *
 * Screeb.eventTrack(
 *   "Product added to cart",
 *   {
 *     product_name: 'Red bike 2021',
 *     category: 'sport',
 *     color: 'red',
 *     price: 299,
 *     count: 1,
 *     reference: '2CF093TG1',
 *     delivery_method: 'UPS',
 *     user_logged: false,
 *     added_at: new Date(),
 *   }
 * );
 * ```
 */
export const eventTrack = (
  eventName: string,
  eventProperties?: PropertyRecord,
) => callScreebCommand("event.track", eventName, eventProperties);

/**
 * Change the current user identity.
 * Warning: Running surveys will be closed.
 *
 * @param userId The unique identifier of your user.
 * @param userProperties The properties of your user.
 * ```text Requirements:
 *   - Property names must be limited to 128 characters
 *   - No more than 1000 attributes
 *   - Supported types for values: string, number, boolean and Date.
 * ```
 *
 * @example
 * ```ts
 * import * as Screeb from "@screeb/sdk-browser";
 *
 * Screeb.identity(
 *   "<your-user-id>",
 *   {
 *     firstname: '<user-firstname>',
 *     lastname: '<user-lastname>',
 *     plan: '<user-plan>',
 *     last_seen_at: new Date(),
 *     authenticated: true
 *   }
 * );
 * ```
 */
export const identity = (userId: string, userProperties?: PropertyRecord) =>
  callScreebCommand("identity", userId, userProperties);

/**
 * Retrieves the current user identity.
 *
 * @example
 * ```ts
 * import * as Screeb from "@screeb/sdk-browser";
 *
 * console.log(await Screeb.identityGet());
 * // {
 * //   anonymous_id: "<UUID>",
 * //   user_id: "<UUID>",
 * //   session_id: "<UUID>",
 * //   session_start: "2023-05-04T16:30:15.882Z",
 * //   session_end: "2023-05-04T17:02:09.087Z",
 * //   channel_id: "<UUID>",
 * //   is_ready: true,
 * // }
 * ```
 */
export const identityGet = (): Promise<ScreebIdentityGetReturn> =>
  callScreebCommand("identity.get") as Promise<ScreebIdentityGetReturn>;

/**
 * Tells Screeb which anonymous id your CDP already uses for the current visitor
 * (Amplitude device id, Segment or RudderStack anonymous id). Screeb adopts it on the
 * current respondent, or switches to the respondent the CDP webhook already created for
 * it. The respondent stays anonymous. 5 to 128 characters. Call it right after `init`.
 *
 * @example
 * ```ts
 * Screeb.init("<your-website-id>");
 * Screeb.setAnonymousId(amplitude.getDeviceId());
 * ```
 */
export const setAnonymousId = (anonymousId: string) =>
  callScreebCommand("identity.anonymous_id", anonymousId);

/**
 * Sets the color scheme of the surveys and messages, overriding the `colorScheme`
 * init option. `"light"` and `"dark"` force it; `"auto"` returns to detection
 * (page markers on `<html>`, then the device setting).
 *
 * @example
 * ```ts
 * import * as Screeb from "@screeb/sdk-browser";
 *
 * Screeb.setColorScheme("dark");
 * ```
 */
export const setColorScheme = (scheme: ScreebColorScheme) =>
  callScreebCommand("color-scheme.set", scheme);

/**
 * Assigns the current user to a group.
 *
 * @param groupName
 * @param groupType
 * @param groupProperties The properties of your user group.
 * ```text Requirements:
 *   - Property names must be limited to 128 characters
 *   - No more than 1000 attributes
 *   - Supported types for values: string, number, boolean and Date.
 * ```
 *
 * @example
 * ```ts
 * import * as Screeb from "@screeb/sdk-browser";
 *
 * Screeb.identityGroupAssign(
 *   'company',
 *   'Apple',
 *   {
 *     address_line_1: 'Apple Campus',
 *     address_line_2: '1 Infinite Loop',
 *     city: 'Cupertino',
 *     zipcode: 95014,
 *     state: 'California',
 *     country: 'United states',
 *   }
 * );
 * ```
 */
export const identityGroupAssign = (
  groupName: string,
  groupType?: string,
  groupProperties?: PropertyRecord,
) =>
  callScreebCommand(
    "identity.group.assign",
    groupType,
    groupName,
    groupProperties,
  );

/**
 * Unassigns the current user to a group.
 *
 * @param groupName The name of your user group.
 * @param groupType The type of your user group.
 *
 * @example
 * ```ts
 * import * as Screeb from "@screeb/sdk-browser";
 *
 * Screeb.identityGroupUnassign('company', 'Apple');
 * ```
 */
export const identityGroupUnassign = (groupName: string, groupType?: string) =>
  callScreebCommand("identity.group.unassign", groupType, groupName);

/**
 * Adds properties to the current user identity.
 *
 * @param userProperties The properties of your user.
 * ```text Requirements:
 *   - Property names must be limited to 128 characters
 *   - No more than 1000 attributes
 *   - Supported types for values: string, number, boolean and Date.
 * ```
 *
 * @example
 * ```ts
 * import * as Screeb from "@screeb/sdk-browser";
 *
 * // Set user properties
 * Screeb.identityProperties(
 *   {
 *     firstname: '<user-firstname>',
 *     lastname: '<user-lastname>',
 *     plan: '<user-plan>',
 *     last_seen_at: new Date(),
 *     authenticated: true
 *   }
 * );
 *
 * // Delete user property : set values to null
 * Screeb.identityProperties(
 *   {
 *     age: null,
 *     company: null,
 *     logged: true,
 *   }
 * );
 * ```
 */
export const identityProperties = (userProperties: PropertyRecord) =>
  callScreebCommand("identity.properties", userProperties);

/**
 * Resets the current user identity.
 * Warning: This command must be called only once, since it creates a new identity on Screeb side.
 *
 * @example
 * ```ts
 * import * as Screeb from "@screeb/sdk-browser";
 *
 * Screeb.identityReset();
 * ```
 */
export const identityReset = () => callScreebCommand("identity.reset");

/**
 * Interrupts a running survey.
 *
 * @example
 * ```ts
 * import * as Screeb from "@screeb/sdk-browser";
 *
 * Screeb.surveyClose();
 * ```
 */
export const surveyClose = () => callScreebCommand("survey.close");

/**
 * Starts a survey by its ID.
 *
 * @example
 * ```ts
 * import * as Screeb from "@screeb/sdk-browser";
 *
 * Screeb.surveyStart(
 *   '<UUID>',
 *   '<UUID>',
 *   false,
 *   { // optional
 *     color: "green",
 *     article_id: 42
 *   },
 *   { // optional
 *     version: "1.0.0",
 *     onSurveyShowed: (payload) => console.log("Survey showed", payload),
 *   },
 *   "en", // optional
 *   "#screeb-survey-container" // optional
 * );
 * ```
 */
export const surveyStart = (
  surveyId: string,
  distributionId?: string,
  allowMultipleResponses = true,
  hiddenFields: PropertyRecord = {},
  hooks?: HooksSurveyStart,
  language?: string,
  selectors?: string | string[],
) =>
  callScreebCommand("survey.start", surveyId, {
    allow_multiple_responses: allowMultipleResponses,
    distribution_id: distributionId,
    hidden_fields: hiddenFields,
    hooks,
    language,
    selectors,
  });

/**
 * Interrupts a running message.
 *
 * @example
 * ```ts
 * import * as Screeb from "@screeb/sdk-browser";
 *
 * Screeb.messageClose();
 * ```
 */
export const messageClose = () => callScreebCommand("message.close");

/**
 * Starts a message by its ID.
 *
 * @example
 * ```ts
 * import * as Screeb from "@screeb/sdk-browser";
 *
 * Screeb.messageStart(
 *   '<UUID>',
 *   false,
 *   {
 *     color: "green",
 *     article_id: 42
 *   },
 *   {
 *     version: "1.0.0",
 *     onMessageShowed: (payload) => console.log("Message showed", payload),
 *   },
 *   "en"
 * );
 * ```
 */
export const messageStart = (
  messageId: string,
  allowMultipleResponses = true,
  hiddenFields: PropertyRecord = {},
  hooks?: HooksMessageStart,
  language?: string,
) =>
  callScreebCommand("message.start", messageId, {
    allow_multiple_responses: allowMultipleResponses,
    language: language,
    hidden_fields: hiddenFields,
    hooks: hooks,
  });

/**
 * Interrupts a running session replay.
 *
 * @example
 * ```ts
 * import * as Screeb from "@screeb/sdk-browser";
 *
 * Screeb.sessionReplayStop();
 * ```
 */
export const sessionReplayStop = () => callScreebCommand("session-replay.stop");

/**
 * Starts a session replay.
 *
 * @example
 * ```ts
 * import * as Screeb from "@screeb/sdk-browser";
 *
 * Screeb.sessionReplayStart();
 * ```
 */
export const sessionReplayStart = () =>
  callScreebCommand("session-replay.start");

/**
 * Marks an element as sensitive in Screeb session replay.
 *
 * The tag records it with masked text content.
 */
export const ScreebMaskText = <T extends Element>(element: T): T => {
  element.classList.add("screeb-mask-text");
  return element;
};

/**
 * Excludes an element from Screeb session replay capture.
 */
export const ScreebNoCapture = <T extends Element>(element: T): T => {
  element.classList.add("screeb-no-capture");
  return element;
};

/**
 * Sets a stable Screeb element ID for IAM targeting and replay context.
 */
export const ScreebId = <T extends Element>(element: T, id: string): T => {
  element.setAttribute("data-screeb-id", id);
  return element;
};

/**
 * Prints the current state of the targeting engine.
 *
 * @example
 * ```ts
 * import * as Screeb from "@screeb/sdk-browser";
 *
 * console.log(await Screeb.targetingDebug());
 * // targeting ************ SCREEB TARGETING RULES DEBUG **************
 * // Disabled surveys are not listed here.
 * //
 * // Screeb channel id: <UUID>
 * // Screeb respondent id: <UUID>
 * //
 * // Survey <UUID>:
 * // https://admin.screeb.app/org/last/survey/<UUID>/share
 * //
 * //   - Rule of type "Device type (desktop/mobile/tablet)": true 🟢
 * //   - Rule of type "Multiple display": true 🟢
 * //   - Rule of type "Capping per time between survey display on current respondent": true 🟢
 * //   - Rule of type "User event count": false 🔴
 * //   - Rule of type "Capping per respondent display count": false 🔴
 * ```
 */
export const targetingDebug = () => callScreebCommand("targeting.debug");
