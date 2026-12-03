using System.IO;
using System.Windows;
using Microsoft.Web.WebView2.Wpf;

internal static class Program
{
    [STAThread]
    static void Main()
    {
        var original = Path.GetFullPath("maquettes/chrime-v4.html");
        if (!File.Exists(original)) throw new FileNotFoundException("Lancer depuis la racine du checkout.", original);
        var view = new WebView2 {
            CreationProperties = new CoreWebView2CreationProperties {
                UserDataFolder = Path.Combine(Path.GetTempPath(), "Chrime-V4-reference-" + Guid.NewGuid())
            },
            Source = new Uri(original)
        };
        var window = new Window { Title = "Référence — maquettes/chrime-v4.html", Width = 1260, Height = 810, Content = view };
        window.Closed += (_, _) => view.Dispose();
        new Application().Run(window);
    }
}
