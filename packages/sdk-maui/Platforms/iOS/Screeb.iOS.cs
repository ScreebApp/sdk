#if IOS
using Foundation;
using Screeb.iOS.Binding;
using NativeScreeb = global::Screeb.iOS.Binding.Screeb;

namespace Screeb.Maui;

public static partial class Screeb
{
    // Dispatches body to the main thread; catches exceptions and forwards them to the returned Task.
    private static Task<bool?> OnMain(Action<TaskCompletionSource<bool?>> body)
    {
        var tcs = new TaskCompletionSource<bool?>(TaskCreationOptions.RunContinuationsAsynchronously);
        NSRunLoop.Main.BeginInvokeOnMainThread(() =>
        {
            try { body(tcs); }
            catch (Exception ex) { tcs.SetException(ex); }
        });
        return tcs.Task;
    }

    // Fire-and-forget calls return true on success and false on failure (never
    // faults the task, so an unobserved fire-and-forget call can't crash the app).
    private static Task<bool?> OnMain(Action body)
    {
        var tcs = new TaskCompletionSource<bool?>(TaskCreationOptions.RunContinuationsAsynchronously);
        NSRunLoop.Main.BeginInvokeOnMainThread(() =>
        {
            try { body(); tcs.SetResult(true); }
            catch (Exception ex)
            {
                System.Diagnostics.Debug.WriteLine($"[Screeb] call failed: {ex}");
                tcs.SetResult(false);
            }
        });
        return tcs.Task;
    }

    private static Task<T?> OnMain<T>(Action<TaskCompletionSource<T?>> body) where T : class
    {
        var tcs = new TaskCompletionSource<T?>(TaskCreationOptions.RunContinuationsAsynchronously);
        NSRunLoop.Main.BeginInvokeOnMainThread(() =>
        {
            try { body(tcs); }
            catch (Exception ex) { tcs.SetException(ex); }
        });
        return tcs.Task;
    }

    public static partial Task<bool?> InitSdk(
        string channelId, string? userId, Dictionary<string, object>? properties,
        ScreebHooks? hooks, ScreebInitOptions? initOptions, string? language)
        => OnMain(() =>
        {
            NativeScreeb.SetSecondarySDK("maui", SdkVersion);
            NativeScreeb.InitSdk(null, channelId, userId,
                ToNSDictionary(ScreebUtils.FormatProperties(properties)) ?? new NSDictionary(),
                new InitOptions(ToInitOptionsDict(initOptions)),
                HooksIOS.ToNSDictionary(HooksRegistry.RegisterHooks(hooks)),
                language);
        });

    private static NSDictionary ToInitOptionsDict(ScreebInitOptions? opts)
    {
        var dict = new NSMutableDictionary
        {
            ["isDebugMode"] = NSNumber.FromBoolean(opts?.IsDebugMode ?? false),
            ["disableMirror"] = NSNumber.FromBoolean(opts?.DisableMirror ?? false)
        };
        if (opts?.ColorScheme != null) dict["colorScheme"] = new NSString(opts.ColorScheme);
        return dict;
    }

    public static partial Task<bool?> CloseSdk()
        => OnMain(() => { HooksRegistry.UnregisterAll(); NativeScreeb.CloseSdk(); });

    public static partial Task<bool?> PauseSdk()
        => OnMain(() => NativeScreeb.PauseSdk());

    public static partial Task<bool?> ResumeSdk()
        => OnMain(() => NativeScreeb.ResumeSdk());

    public static partial Task<bool?> HandleDeepLink(string url)
        => OnMain(() => NativeScreeb.HandleDeepLink(new NSUrl(url)));

    public static partial Task<bool?> SetIdentity(string userId, Dictionary<string, object>? properties)
        => OnMain(() => NativeScreeb.SetIdentity(
            userId, ToNSDictionary(ScreebUtils.FormatProperties(properties)) ?? new NSDictionary()));

    public static partial Task<bool?> SetProperties(Dictionary<string, object>? properties)
        => OnMain(() => NativeScreeb.VisitorProperty(
            ToNSDictionary(ScreebUtils.FormatProperties(properties)) ?? new NSDictionary()));

    public static partial Task<bool?> ResetIdentity()
        => OnMain(() => NativeScreeb.ResetIdentity());

    public static partial Task<bool?> SetAnonymousId(string anonymousId)
        => OnMain(() => NativeScreeb.SetAnonymousId(anonymousId));

    public static partial Task<bool?> SetColorScheme(string scheme)
        => OnMain(() => NativeScreeb.SetColorScheme(scheme));

    public static partial Task<Dictionary<string, object>?> GetIdentity()
        => OnMain<Dictionary<string, object>>(tcs =>
            NativeScreeb.GetIdentity((identity, error) =>
            {
                if (error != null) tcs.SetException(new Exception(error.LocalizedDescription));
                else tcs.SetResult(FromNSDictionary(identity));
            }));

    public static partial Task<bool?> AssignGroup(string? groupType, string groupName, Dictionary<string, object>? properties)
        => OnMain(() => NativeScreeb.AssignGroup(
            groupType, groupName, ToNSDictionary(ScreebUtils.FormatProperties(properties)) ?? new NSDictionary()));

    public static partial Task<bool?> UnassignGroup(string? groupType, string groupName, Dictionary<string, object>? properties)
        => OnMain(() => NativeScreeb.UnassignGroup(
            groupType, groupName, ToNSDictionary(ScreebUtils.FormatProperties(properties)) ?? new NSDictionary()));

    public static partial Task<bool?> TrackEvent(string name, Dictionary<string, object>? properties)
        => OnMain(() => NativeScreeb.TrackEvent(
            name, ToNSDictionary(ScreebUtils.FormatProperties(properties)) ?? new NSDictionary()));

    public static partial Task<bool?> TrackScreen(string name, Dictionary<string, object>? properties)
        => OnMain(() => NativeScreeb.TrackScreen(
            name, ToNSDictionary(ScreebUtils.FormatProperties(properties)) ?? new NSDictionary()));

    public static partial Task<bool?> StartSurvey(
        string surveyId, bool allowMultipleResponses, Dictionary<string, object>? hiddenFields,
        bool ignoreSurveyStatus, ScreebHooks? hooks, string? language, string? distributionId)
        => OnMain(() => NativeScreeb.StartSurvey(
            surveyId, allowMultipleResponses,
            ToNSDictionary(ScreebUtils.FormatProperties(hiddenFields)) ?? new NSDictionary(),
            ignoreSurveyStatus,
            HooksIOS.ToNSDictionary(HooksRegistry.RegisterHooks(hooks)),
            language, distributionId));

    public static partial Task<bool?> CloseSurvey(string? surveyId)
        => OnMain(() => NativeScreeb.CloseSurvey(surveyId));

    public static partial Task<bool?> StartMessage(
        string messageId, bool allowMultipleResponses, Dictionary<string, object>? hiddenFields,
        bool ignoreMessageStatus, ScreebHooks? hooks, string? language, string? distributionId)
        => OnMain(() => NativeScreeb.StartMessage(
            messageId, allowMultipleResponses,
            ToNSDictionary(ScreebUtils.FormatProperties(hiddenFields)) ?? new NSDictionary(),
            ignoreMessageStatus,
            HooksIOS.ToNSDictionary(HooksRegistry.RegisterHooks(hooks)),
            language, distributionId));

    public static partial Task<bool?> CloseMessage(string? messageId)
        => OnMain(() => NativeScreeb.CloseMessage(messageId));

    public static partial Task<bool?> SessionReplayStart()
        => OnMain(() => NativeScreeb.SessionReplayStart());

    public static partial Task<bool?> SessionReplayStop()
        => OnMain(() => NativeScreeb.SessionReplayStop());

    public static partial Task<string?> Debug()
        => OnMain<string>(tcs =>
            NativeScreeb.Debug((info, error) =>
            {
                if (error != null) tcs.SetException(new Exception(error.LocalizedDescription));
                else tcs.SetResult(info);
            }));

    public static partial Task<string?> DebugTargeting()
        => OnMain<string>(tcs =>
            NativeScreeb.DebugTargeting((info, error) =>
            {
                if (error != null) tcs.SetException(new Exception(error.LocalizedDescription));
                else tcs.SetResult(info);
            }));

    // --- Helpers ---

    private static NSDictionary? ToNSDictionary(Dictionary<string, object>? dict)
    {
        if (dict == null) return null;
        var keys = new List<NSObject>();
        var values = new List<NSObject>();
        foreach (var (k, v) in dict)
        {
            keys.Add(new NSString(k));
            values.Add(ToNSObject(v));
        }
        return NSDictionary.FromObjectsAndKeys(values.ToArray(), keys.ToArray());
    }

    private static NSObject ToNSObject(object value)
    {
        if (value is NSObject nsObject) return nsObject;
        if (value is string s) return new NSString(s);
        if (value is bool b) return NSNumber.FromBoolean(b);
        if (value is int i) return NSNumber.FromInt32(i);
        if (value is long l) return NSNumber.FromInt64(l);
        if (value is float f) return NSNumber.FromFloat(f);
        if (value is double d) return NSNumber.FromDouble(d);
        if (value is Dictionary<string, object> nested) return ToNSDictionary(nested) ?? new NSDictionary();
        if (value is IDictionary<string, object> nestedDict) return ToNSDictionary(new Dictionary<string, object>(nestedDict)) ?? new NSDictionary();
        return new NSString(value.ToString() ?? "");
    }

    private static Dictionary<string, object>? FromNSDictionary(NSDictionary? dict)
    {
        if (dict == null) return null;
        var result = new Dictionary<string, object>();
        foreach (var key in dict.Keys)
            result[key.ToString() ?? ""] = dict[key]?.ToString() ?? "";
        return result;
    }
}
#endif
