using Screeb.Maui;

namespace ExampleMaui;

/// <summary>A slot in a recycled list row, below the first screen.</summary>
public class EmbedListPage : ContentPage
{
    private const int SlotRow = 12;

    public EmbedListPage()
    {
        var rows = new CollectionView
        {
            ItemsSource = Enumerable.Range(0, 40).ToList(),
            ItemTemplate = new RowTemplateSelector(),
        };
        var back = new Button { Text = "Back" };
        back.Clicked += async (_, _) => await Navigation.PopModalAsync();
        Content = new Grid
        {
            RowDefinitions = { new RowDefinition(GridLength.Auto), new RowDefinition(GridLength.Star) },
            Children = { back, rows },
        };
        Grid.SetRow(rows, 1);
    }

    private sealed class RowTemplateSelector : DataTemplateSelector
    {
        private readonly DataTemplate _slot = new(() => new ScreebEmbedView { Name = "inpage" });
        private readonly DataTemplate _row = new(() =>
        {
            var label = new Label { Padding = 16, FontSize = 16 };
            label.SetBinding(Label.TextProperty, new Binding(".", stringFormat: "Row {0}"));
            return label;
        });

        protected override DataTemplate OnSelectTemplate(object item, BindableObject container) =>
            (int)item == SlotRow ? _slot : _row;
    }
}
