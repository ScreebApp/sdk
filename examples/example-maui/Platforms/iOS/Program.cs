using Foundation;
using UIKit;

namespace ExampleMaui;

public class Program
{
    static void Main(string[] args) =>
        UIApplication.Main(args, null, typeof(AppDelegate));
}

public class AppDelegate : MauiUIApplicationDelegate
{
    protected override MauiApp CreateMauiApp() => MauiProgram.CreateMauiApp();
}

// Screeb deep links (screeb-* scheme) open in-app: with scenes they reach the scene, not the app delegate.
[Register("SceneDelegate")]
public class SceneDelegate : MauiUISceneDelegate
{
    public override void WillConnect(UIScene scene, UISceneSession session, UISceneConnectionOptions connectionOptions)
    {
        base.WillConnect(scene, session, connectionOptions);
        HandleDeepLinks(connectionOptions.UrlContexts);
    }

    [Export("scene:openURLContexts:")]
    public void OpenUrlContexts(UIScene scene, NSSet<UIOpenUrlContext> urlContexts) =>
        HandleDeepLinks(urlContexts);

    private static void HandleDeepLinks(NSSet<UIOpenUrlContext>? urlContexts)
    {
        foreach (var context in urlContexts ?? [])
            _ = global::Screeb.Maui.Screeb.HandleDeepLink(context.Url.AbsoluteString ?? "");
    }
}
