using Microsoft.Extensions.Logging;
using Screeb.Maui;

namespace ExampleMaui;

public static class MauiProgram
{
    public static MauiApp CreateMauiApp()
    {
        var builder = MauiApp.CreateBuilder();
        builder.UseMauiApp<App>().UseScreeb();

#if DEBUG
        builder.Logging.AddDebug();
#endif

        return builder.Build();
    }
}
