#if ANDROID
using Microsoft.Maui.Handlers;
using NativeScreebEmbedView = App.Screeb.Sdk.ScreebEmbedView;

namespace Screeb.Maui;

// The native slot measures to its widget's height and asks for a layout when it changes.
public partial class ScreebEmbedViewHandler : ViewHandler<ScreebEmbedView, NativeScreebEmbedView>
{
    protected override NativeScreebEmbedView CreatePlatformView() => new(Context, VirtualView.Name);

    private static void MapName(ScreebEmbedViewHandler handler, ScreebEmbedView view) =>
        handler.PlatformView.Name = view.Name;
}
#endif
