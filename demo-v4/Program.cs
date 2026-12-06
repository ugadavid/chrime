using System.IO;
using System.Security.Cryptography;
using System.Text.Json;
using System.Windows;
using Chrime;
using Microsoft.Win32;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.Wpf;

internal static class Program
{
    [System.Runtime.InteropServices.DllImport("user32.dll")]
    private static extern uint GetDoubleClickTime();

    [STAThread]
    static void Main(string[] args)
    {
        string root;
        if (args.Length == 0)
            root = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Trucabule", "Chrime");
        else if (args is ["--essai", var id] && Guid.TryParseExact(id,"D",out var session))
            root = Path.Combine(Path.GetTempPath(), "Chrime-Atelier-012",session.ToString());
        else { MessageBox.Show("Argument attendu : --essai suivi d’un GUID."); return; }

        var isolated=args.Length!=0;
        var chrome=new ChromeProfiles(isolated ? Path.Combine(root,"Chrome") : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Google","Chrome","User Data"),isolated);
        var view = new WebView2();
        var window = new Window { Icon = System.Windows.Media.Imaging.BitmapFrame.Create(new Uri("pack://application:,,,/chrime.ico")), Title = "Chrime — Atelier V4 · Mon univers et Sources Chrome", Width = 1260, Height = 810, Content = view };
        Library? library=null;
        FileStream? ownership=null;
        const string page="https://atelier-007.invalid/chrime-v4.html";
        Preview? preview=null;
        string? file=null;
        bool busy=false;
        void Send(string kind,object? value) => view.CoreWebView2.PostWebMessageAsJson(JsonSerializer.Serialize(new {kind,value}));
        void Message(string json)
        {
            if(library==null || busy || view.CoreWebView2.Source!=page) return;
            busy=true;
            try {
                if(json.Length>65536) throw new InvalidDataException("Message trop long.");
                using var msg=JsonDocument.Parse(json);
                var data=msg.RootElement;
                switch(data.GetProperty("cmd").GetString())
                {
                    case "manualIcon":
                        var iconResource=data.GetProperty("id").GetInt64();
                        byte[]? pixels=null;
                        if(!data.GetProperty("remove").GetBoolean()){
                            var chooser=new OpenFileDialog{Title="Choisir une icône PNG locale",Filter="Petite image PNG|*.png"};
                            if(chooser.ShowDialog(window)!=true)break;
                            if(new Uri(chooser.FileName).IsUnc || new DriveInfo(Path.GetPathRoot(chooser.FileName)!).DriveType==DriveType.Network)throw new InvalidDataException("Choisissez un fichier local.");
                            using var input=File.OpenRead(chooser.FileName);
                            if(input.Length>SiteIcon.MaxBytes)throw new InvalidDataException("PNG de 64 Kio maximum.");
                            var encoded=new byte[(int)input.Length];input.ReadExactly(encoded);
                            pixels=SiteIcon.Pixels(encoded)??throw new InvalidDataException("PNG invalide ou dimensions supérieures à 128 × 128.");
                        }
                        library.Record(()=>library.ManualIcon(iconResource,pixels));
                        Send("personal",library.PersonalState());
                        break;
                    case "backup":
                        var saver=new SaveFileDialog{Title="Sauvegarder la bibliothèque — contient vos URL et votre classement",DefaultExt=".chrime",Filter="Bibliothèque Chrime|*.chrime",FileName="Bibliotheque.chrime"};
                        if(saver.ShowDialog(window)==true){library.SaveBackup(saver.FileName);Send("openResult","Bibliothèque sauvegardée.");}
                        break;
                    case "restore":
                        var loader=new OpenFileDialog{Title="Restaurer une bibliothèque",Filter="Bibliothèque Chrime|*.chrime"};
                        if(loader.ShowDialog(window)!=true)break;
                        var rescue=library.RestoreBackup(loader.FileName,()=>MessageBox.Show(window,"Remplacer toute la bibliothèque actuelle ? Une copie de secours sera conservée. Les profils Chrome seront à confirmer et l’annulation de session sera réinitialisée.","Confirmer la restauration",MessageBoxButton.YesNoCancel,MessageBoxImage.Warning,MessageBoxResult.Cancel)==MessageBoxResult.Yes);
                        if(rescue!=null){preview=null;file=null;Send("state",library.State());Send("personal",library.PersonalState());Send("restored",rescue);}
                        break;
                    case "profiles": Send("profiles",chrome.Read()); break;
                    case "bindChrome":
                        var binding=data.GetProperty("profileId").GetString()!;
                        if (!chrome.Read().ContainsKey(binding)) throw new InvalidDataException("Profil indisponible.");
                        if(data.GetProperty("source").GetBoolean()) library.BindChrome(true,data.GetProperty("id").GetInt64(),binding);
                        else library.Record(()=>library.BindResourceProfiles(data.GetProperty("ids").EnumerateArray().Select(e=>e.GetInt64()),binding));
                        Send("personal",library.PersonalState());
                        break;
                    case "openChrome":
                        foreach(var item in data.GetProperty("items").EnumerateArray()) library.CheckRestoredChoice(item);
                        var requests=data.GetProperty("items").EnumerateArray().Select(item=>(key:item.GetProperty("id").GetInt64(), profile:item.GetProperty("profileId").GetString()!)).DistinctBy(item=>item.key).ToList();
                        var profiles=chrome.Read();
                        var plan=requests.Select(item=>(item.key,item.profile,url:library.OpenUrl(item.key))).ToList();
                        if(plan.Any(item=>!profiles.ContainsKey(item.profile))) throw new InvalidDataException("Profil disparu. Choisissez à nouveau.");
                        var sent=0;
                        string? failure=null;
                        foreach(var item in plan){
                            try { chrome.Launch(item.profile,item.url); library.Opened(item.key,item.profile); sent++; }
                            catch(Exception ex){ failure=ex.Message; break; }
                        }
                        Send("personal",library.PersonalState());
                        Send("openResult",$"{sent}/{plan.Count} transmis à Chrome."+ (failure==null?"":" "+failure));
                        break;
                    case "state": Send("personal",library.PersonalState()); Send("state",library.State()); break;
                    case "folder" or "resource" or "associate":
                        var command=data.GetProperty("cmd").GetString()!;
                        long saved=0;library.Record(()=>saved=library.WritePersonal(command,data));
                        Send("personal",library.PersonalState());
                        Send("saved",new {kind=command=="folder"?"f":"r",id=saved});
                        break;
                    case "arrange":
                        library.Record(()=>library.Arrange(data));
                        Send("personal",library.PersonalState());
                        Send("arranged",null);
                        break;
                    case "pin" or "trash" or "recover" or "purge" or "undo" or "redo":
                        var feedback=library.Recovery(data);
                        Send("personal",library.PersonalState());
                        Send("recovered",feedback);
                        break;
                    case "choose":
                        preview=null; file=null;
                        var picker=new OpenFileDialog {Title="Importer des favoris Netscape",Filter="Favoris HTML|*.html;*.htm"};
                        if(picker.ShowDialog(window)!=true) break;
                        file=picker.FileName;
                        preview=Preview.Read(file);
                        Send("preview",new { entries=preview.Entries.Take(12),folders=preview.Entries.Count(e=>e.Url==null),
                            links=preview.Entries.Count(e=>e.Url!=null),warnings=preview.Warnings.GroupBy(w=>w).Select(g=>$"{g.Count()} × {g.Key}") });
                        break;
                    case "cancel": preview=null; file=null; break;
                    case "import" when preview!=null && file!=null:
                        var name=data.GetProperty("name").GetString()?.Trim()??"";
                        var profile=data.GetProperty("profile").GetString()?.Trim();
                        string? consent=null;
                        if(preview.Entries.All(e=>e.Url==null) && library.SourceHash(name) is string previous && previous!=preview.Hash)
                        {
                            var warning=$"Remplacer les occurrences courantes de « {name} » par {preview.Entries.Count} dossier(s) et zéro lien importable ? Les ressources et provenances seront conservées.";
                            if(MessageBox.Show(window,warning,"Confirmer le remplacement",MessageBoxButton.YesNoCancel,MessageBoxImage.Warning,MessageBoxResult.Cancel)!=MessageBoxResult.Yes) break;
                            consent=previous;
                        }
                        using(var stream=File.OpenRead(file))
                        {
                            if(stream.Length>4*1024*1024 || Convert.ToHexString(SHA256.HashData(stream))!=preview.Hash)
                                throw new InvalidDataException("Le fichier a changé. Annulez et choisissez-le à nouveau.");
                            var changed=library.Import(preview,name,string.IsNullOrEmpty(profile)?null:profile,consent);
                            preview=null; file=null;
                            Send("state",library.State());
                            Send("personal",library.PersonalState());
                            Send("done",new {name,changed});
                        }
                        break;
                }
            } catch(Exception ex) { Send("error",ex.Message); }
            finally { busy=false; }
        }
        window.Loaded += async (_,_) => {
            try {
                Directory.CreateDirectory(root);
                ownership=new FileStream(Path.Combine(root,"bibliotheque.lock"),FileMode.OpenOrCreate,FileAccess.ReadWrite,FileShare.None);
                library=new Library(Path.Combine(root,"bibliotheque.sqlite"),personal:true);
                var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(root,"WebView2"));
                await view.EnsureCoreWebView2Async(env);
                var core=view.CoreWebView2;
                core.Settings.AreHostObjectsAllowed=false;
                core.NavigationStarting+=(_,e)=>e.Cancel=e.Uri!=page;
                core.FrameNavigationStarting+=(_,e)=>e.Cancel=true;
                core.NewWindowRequested+=(_,e)=>e.Handled=true;
                core.PermissionRequested+=(_,e)=>e.State=CoreWebView2PermissionState.Deny;
                core.WebMessageReceived+=(_,e)=>{if(e.Source==page) {var json=e.WebMessageAsJson; window.Dispatcher.InvokeAsync(()=>Message(json));}};
                var surface=File.ReadAllText(Path.Combine(AppContext.BaseDirectory,"surface","chrime-v4.html"));
                // The current folder already occupies the central SVG node.
                surface=surface.Replace("filter(x=>x!=='root').map(F)","filter(x=>x!=='root'&&x!==loc).map(F)")
                    .Replace("if(scope==='mine'&&loc!=='root'&&!fs.some(f=>f.id===loc)&&F(loc))fs.unshift(F(loc));","")
                    .Replace("if(!rs.length&&!fs.length)return","if(!rs.length&&!fs.length&&!(scope==='mine'&&F(loc)))return")
                    .Replace("let lookup=id=>nodes.find(n=>n.id===id)","let lookup=id=>scope==='mine'&&id==='f:'+loc?nodes[0]:nodes.find(n=>n.id===id)");
                surface=surface.Replace("'<button class=\"panelbtn\" data-nav=\"root\" data-drop=\"root\">✳ Mon univers</button>'+tree('root')","tree('root')")
                    .Replace("fullTree(loc)+links().map(r=>row('r',r)).join('')","fullTree(loc)")
                    .Replace("Mon univers</h2>'+tree('root')","Mon univers</h2>'+tree('root','ranger')");
                surface=surface.Replace("*900/gp.w","")
                    .Replace("dates(x.date)","itemDate(x)")
                    .Replace("<strong>Ajout :</strong> ", "")
                    .Replace("Date d’ajout (facultative)", "Date personnelle (facultative)")
                    .Replace("<strong>Création :</strong> '+itemDate(x)","<strong>Date personnelle :</strong> '+dates(x.date)")
                    .Replace("function dates(d)", "function itemDate(x){if(!x.url)return dates(x.date);return x.sourceAdded==null?'Date du favori inconnue':'Favori depuis le '+new Date(x.sourceAdded*1000).toLocaleDateString('fr-FR')}\nfunction dates(d)")
                    .Replace("new Date(d);return isNaN(t)", "new Date(/^\\d{4}-\\d{2}-\\d{2}$/.test(d)?d+'T12:00:00':d);return isNaN(t)");
                surface=surface.Replace("Ouvrir (simulation)","Ouvrir").Replace("Ouvrir les liens (simulation)","Ouvrir les liens").Replace("Ouvrir (simulé)","Ouvrir");
                // The historical HTML also drives the standalone mock-up. Strip its demo-only controls here.
                surface=surface.Replace("<div id=\"bulk\" class=\"bar hidden\"></div>","")
                    .Replace("<button id=\"reset\">Réinitialiser la démo</button>","<span id=\"selectionCount\" role=\"status\"></span>");
                surface=System.Text.RegularExpressions.Regex.Replace(surface,@"\$\('bulk'\)\.classList\.toggle\('hidden',!sel\.size\);[^\r\n]*","");
                surface=System.Text.RegularExpressions.Regex.Replace(surface,@"\$\('reset'\)\.onclick=.*?(?=\$\('help'\)\.onclick)","");
                surface=System.Text.RegularExpressions.Regex.Replace(surface,@"^document\.addEventListener\('contextmenu',e=>\{let b=e\.target\.closest\('[^\r\n]*","",System.Text.RegularExpressions.RegexOptions.Multiline);
                const string startup="$('size').oninput();render();";
                if(!surface.Contains(startup))throw new InvalidDataException("Initialisation V4 introuvable.");
                var adapters=$"const systemDoubleClickTime={GetDoubleClickTime()};\n"+File.ReadAllText(Path.Combine(AppContext.BaseDirectory,"import.js"))+"\n"+
                    File.ReadAllText(Path.Combine(AppContext.BaseDirectory,"univers.js"))+"\n"+File.ReadAllText(Path.Combine(AppContext.BaseDirectory,"retrouver.js"))+"\n"+File.ReadAllText(Path.Combine(AppContext.BaseDirectory,"gestes.js"))+"\n"+File.ReadAllText(Path.Combine(AppContext.BaseDirectory,"vues.js"))+"\n"+File.ReadAllText(Path.Combine(AppContext.BaseDirectory,"arbre.js"))+"\n"+File.ReadAllText(Path.Combine(AppContext.BaseDirectory,"ouverture.js"))+"\n"+File.ReadAllText(Path.Combine(AppContext.BaseDirectory,"favicons.js"));
                surface=surface.Replace(startup,"(()=>{"+adapters+"\n"+File.ReadAllText(Path.Combine(AppContext.BaseDirectory,"commandes.js"))+"\n"+File.ReadAllText(Path.Combine(AppContext.BaseDirectory,"defilement.js"))+"\n})();"+startup);
                var bytes=System.Text.Encoding.UTF8.GetBytes(surface);
                const string iconBase="https://atelier-007.invalid/icons/";
                core.AddWebResourceRequestedFilter(iconBase+"*",CoreWebView2WebResourceContext.All);
                core.AddWebResourceRequestedFilter(page,CoreWebView2WebResourceContext.Document);
                core.WebResourceRequested+=(_,e)=>{
                    if(e.Request.Uri.StartsWith(iconBase,StringComparison.Ordinal)){
                        var key=e.Request.Uri[iconBase.Length..];
                        var png=key.Length==64 && key.All(Uri.IsHexDigit)?library.IconPng(key):null;
                        e.Response=env.CreateWebResourceResponse(new MemoryStream(png??[],false),png==null?404:200,png==null?"Absent":"OK","Content-Type: image/png");
                    }
                    else if(e.Request.Uri==page)e.Response=env.CreateWebResourceResponse(new MemoryStream(bytes,false),200,"OK","Content-Type: text/html; charset=utf-8");
                };
                core.Navigate(page);
            } catch(Exception ex) {MessageBox.Show(window,ex.Message,"Ouverture de Chrime");window.Close();}
        };
        window.Closed+=(_,_)=>{view.Dispose();library?.Dispose();ownership?.Dispose();};
        new Application().Run(window);
    }
}
