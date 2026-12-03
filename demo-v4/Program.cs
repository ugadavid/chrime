using System.IO;
using System.Windows;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.Wpf;

internal static class Program
{
    [STAThread]
    static void Main()
    {
        var view = new WebView2();
        var window = new Window { Title = "Chrime — Démo visuelle V4", Width = 1260, Height = 810, Content = view };
        window.Loaded += async (_, _) =>
        {
            try
            {
                var profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    "Trucabule", "Chrime-DemoV4", "WebView2");
                var environment = await CoreWebView2Environment.CreateAsync(null, profile);
                await view.EnsureCoreWebView2Async(environment);
                const string page = "https://demo-v4.invalid/chrime-v4.html";
                var core = view.CoreWebView2;
                core.Settings.AreHostObjectsAllowed = false;
                core.Settings.IsWebMessageEnabled = false;
                core.SetVirtualHostNameToFolderMapping("demo-v4.invalid", Path.Combine(AppContext.BaseDirectory, "surface"),
                    CoreWebView2HostResourceAccessKind.Deny);
                core.NavigationStarting += (_, e) => e.Cancel = e.Uri != page;
                core.NewWindowRequested += (_, e) => e.Handled = true;
                core.Navigate(page);
            }
            catch (Exception error)
            {
                MessageBox.Show(window, error.Message, "Ouverture de la démo V4");
                window.Close();
            }
        };
        window.Closed += (_, _) => view.Dispose();
        new Application().Run(window);
    }
}
