using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.Wpf;
using Microsoft.Win32;
using System.IO;
using System.Text.Json;
using System.Windows;

namespace Chrime;

internal static class Program
{
    [STAThread]
    static void Main()
    {
        var app = new Application();
        app.Run(new MainWindow());
    }
}

internal sealed class MainWindow : Window
{
    const string Origin = "https://chrime.invalid";
    const string Page = Origin + "/index.html";
    readonly WebView2 web = new();
    Library? library;
    Preview? preview;
    bool busy;
    public MainWindow(string? libraryDirectory = null, Func<string?>? chooseHtml = null)
    {
        Title="Chrime";
        Width=1260; Height=810; MinWidth=700; MinHeight=480;
        Content=web;
        Loaded += async (_,_) =>
        {
            try
            {
                var root=libraryDirectory ?? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Trucabule","Chrime");
                Directory.CreateDirectory(root);
                library=new(Path.Combine(root,"bibliotheque.sqlite"));
                var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(root,"WebView2"));
                await web.EnsureCoreWebView2Async(env);
                var core=web.CoreWebView2;
                core.Settings.AreHostObjectsAllowed=false;
                core.Settings.AreDevToolsEnabled=false;
                core.Settings.AreDefaultContextMenusEnabled=false;
                core.Settings.IsZoomControlEnabled=false;
                core.SetVirtualHostNameToFolderMapping("chrime.invalid",Path.Combine(AppContext.BaseDirectory,"ui"),CoreWebView2HostResourceAccessKind.Deny);
                core.NavigationStarting+=(_,e)=>e.Cancel=e.Uri!=Page;
                core.FrameNavigationStarting+=(_,e)=>e.Cancel=true;
                core.NewWindowRequested+=(_,e)=>e.Handled=true;
                core.PermissionRequested+=(_,e)=>e.State=CoreWebView2PermissionState.Deny;
                core.DownloadStarting+=(_,e)=>e.Cancel=true;
                core.WebMessageReceived+=(_,args)=>Message(args,chooseHtml ?? ChooseHtml);
                core.Navigate(Page);
            }
            catch(Exception e)
            {
                MessageBox.Show(this,"Impossible de démarrer Chrime. Vérifiez le runtime Microsoft Edge WebView2 et l’accès à la bibliothèque.\n"+e.Message,"Chrime");
                Close();
            }
        };
        Closed+=(_,_)=>{ web.Dispose(); library?.Dispose(); };
    }
    void Send(string kind, object? value)=>web.CoreWebView2.PostWebMessageAsJson(JsonSerializer.Serialize(new {kind,value}));
    string? ChooseHtml()
    {
        var dialog=new OpenFileDialog { Filter="Favoris HTML (*.html;*.htm)|*.html;*.htm", Title="Importer des favoris Netscape" };
        return dialog.ShowDialog(this)==true ? dialog.FileName : null;
    }
    void Message(CoreWebView2WebMessageReceivedEventArgs args, Func<string?> chooseHtml)
    {
        if(args.Source!=Page || web.CoreWebView2.Source!=Page || library==null || busy) return;
        busy=true;
        try
        {
            var json=args.WebMessageAsJson;
            if(json.Length>2048) throw new InvalidDataException("Message trop long.");
            using var doc=JsonDocument.Parse(json);
            var msg=doc.RootElement;
            switch(msg.GetProperty("cmd").GetString())
            {
                case "state": Send("state",library.State()); break;
                case "choose":
                    preview=null;
                    var file=chooseHtml();
                    if(file==null) break;
                    preview=Preview.Read(file);
                    Send("preview",new { name=Path.GetFileNameWithoutExtension(file), folders=preview.Entries.Count(e=>e.Url==null),
                        links=preview.Entries.Count(e=>e.Url!=null), sample=preview.Entries.Take(8).Select(e=>e.Title),
                        warnings=preview.Warnings.GroupBy(w=>w).Select(g=>$"{g.Count()} × {g.Key}") });
                    break;
                case "cancel": preview=null; break;
                case "import" when preview!=null:
                    var profile=msg.GetProperty("profile").GetString()?.Trim();
                    var name=msg.GetProperty("name").GetString()?.Trim() ?? "";
                    string? confirmedHash=null;
                    if(preview.Entries.All(e=>e.Url==null) && library.SourceHash(name) is string previous && previous!=preview.Hash)
                    {
                        var excluded=preview.Warnings.Count(w=>w.StartsWith("Lien exclu"));
                        var warning=$"Aucun favori importable ({excluded} lien(s) exclu(s)). Les occurrences courantes de « {name} » seront remplacées par {preview.Entries.Count} dossier(s) et zéro lien. Les ressources et leurs provenances seront conservées. Continuer ?";
                        if(MessageBox.Show(this,warning,"Confirmer le remplacement",MessageBoxButton.YesNoCancel,
                            MessageBoxImage.Warning,MessageBoxResult.Cancel)!=MessageBoxResult.Yes) break;
                        confirmedHash=previous;
                    }
                    var changed=library.Import(preview,name,string.IsNullOrEmpty(profile)?null:profile,confirmedHash);
                    preview=null;
                    Send("state",library.State());
                    Send("done",changed?"Source enregistrée.":"Fichier identique. Source inchangée.");
                    break;
                case "prefs":
                    library.Prefs(msg.GetProperty("l").GetBoolean(),msg.GetProperty("r").GetBoolean(),msg.GetProperty("dark").GetBoolean(),msg.GetProperty("size").GetInt32());
                    break;
                default: throw new InvalidDataException("Commande indisponible.");
            }
        }
        catch(Exception e) { Send("error",e.Message); }
        finally { busy=false; }
    }
}
