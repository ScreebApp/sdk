using Microsoft.Maui.Controls;
using Microsoft.Maui.Hosting;

namespace Screeb.Maui;

/// <summary>
/// A slot where Screeb shows in-page surveys and embedded messages, inside your layout.
/// It takes the width its parent gives it and the height of the widget, 0 when nothing shows.
/// Target it in Screeb with <c>#screeb-embed-&lt;name&gt;</c>. Needs <see cref="ScreebMauiAppBuilderExtensions.UseScreeb"/>.
/// </summary>
public class ScreebEmbedView : View
{
    public static readonly BindableProperty NameProperty =
        BindableProperty.Create(nameof(Name), typeof(string), typeof(ScreebEmbedView), string.Empty);

    /// <summary>Letters, digits, <c>-</c> and <c>_</c>.</summary>
    public string Name
    {
        get => (string)GetValue(NameProperty);
        set => SetValue(NameProperty, value);
    }
}

public static class ScreebMauiAppBuilderExtensions
{
    /// <summary>Registers the handler of <see cref="ScreebEmbedView"/>.</summary>
    public static MauiAppBuilder UseScreeb(this MauiAppBuilder builder) =>
        builder.ConfigureMauiHandlers(handlers => handlers.AddHandler<ScreebEmbedView, ScreebEmbedViewHandler>());
}

public partial class ScreebEmbedViewHandler
{
    public static readonly IPropertyMapper<ScreebEmbedView, ScreebEmbedViewHandler> Mapper =
        new PropertyMapper<ScreebEmbedView, ScreebEmbedViewHandler>(ViewMapper)
        {
            [nameof(ScreebEmbedView.Name)] = MapName,
        };

    public ScreebEmbedViewHandler() : base(Mapper) { }
}
