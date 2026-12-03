#if IOS
using CoreGraphics;
using Microsoft.Maui.Handlers;
using UIKit;
using NativeScreebEmbedView = Screeb.iOS.Binding.ScreebEmbedView;

namespace Screeb.Maui;

public partial class ScreebEmbedViewHandler : ViewHandler<ScreebEmbedView, ScreebEmbedHost>
{
    protected override ScreebEmbedHost CreatePlatformView() =>
        new(VirtualView.Name, () => VirtualView?.InvalidateMeasure());

    private static void MapName(ScreebEmbedViewHandler handler, ScreebEmbedView view) =>
        handler.PlatformView.Slot.Name = view.Name;
}

/// <summary>Holds the native slot and gives MAUI its height, which MAUI does not read from UIKit.</summary>
public sealed class ScreebEmbedHost : UIView
{
    internal NativeScreebEmbedView Slot { get; }
    private readonly Action _onHeightChange;
    private nfloat _reportedHeight = -1;

    internal ScreebEmbedHost(string name, Action onHeightChange)
    {
        _onHeightChange = onHeightChange;
        Slot = new NativeScreebEmbedView(name) { TranslatesAutoresizingMaskIntoConstraints = false };
        AddSubview(Slot);
        // The slot's required intrinsic height wins; with fit-to-parent it has none and fills this view.
        var bottom = Slot.BottomAnchor.ConstraintEqualTo(BottomAnchor);
        bottom.Priority = (float)UILayoutPriority.DefaultLow;
        NSLayoutConstraint.ActivateConstraints([
            Slot.TopAnchor.ConstraintEqualTo(TopAnchor),
            Slot.LeadingAnchor.ConstraintEqualTo(LeadingAnchor),
            Slot.TrailingAnchor.ConstraintEqualTo(TrailingAnchor),
            bottom,
        ]);
    }

    private nfloat ContentHeight => nfloat.Max(Slot.IntrinsicContentSize.Height, 0);

    public override CGSize SizeThatFits(CGSize size) => new(size.Width, ContentHeight);

    // The slot invalidates its intrinsic height when its widget resizes, which lays this view out again.
    public override void LayoutSubviews()
    {
        base.LayoutSubviews();
        var height = ContentHeight;
        if (height == _reportedHeight) return;
        _reportedHeight = height;
        _onHeightChange();
    }
}
#endif
