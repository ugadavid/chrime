using Chrime;
using Microsoft.Data.Sqlite;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.Wpf;
using System.IO;
using System.Windows;
using System.Windows.Automation;
using System.Runtime.InteropServices;
using System.Text.Json;

class Recette
{
    static readonly string Root=Path.Combine(Path.GetTempPath(),"Chrime-recette-"+Guid.NewGuid());
    static readonly string Original=Path.GetFullPath("fixtures/atelier.html");
    static readonly string Variant=Path.GetFullPath("fixtures/atelier-variante.html");
    static void Check(bool ok,string label)
    {
        if(!ok) throw new Exception(label);
        Console.WriteLine("OK "+label);
    }
    [STAThread]
    static int Main(string[] args)
    {
        Directory.CreateDirectory(Root);
        if(args is ["--favicons"]){FaviconTests.Run(Root);return 0;}
        if(args is ["--backup"]){BackupTests.Run(Root);return 0;}
        if(args is ["--chrome"]){
            var file=Path.Combine(Root,"chrome.sqlite");
            using(var library=new Library(file,true)){
                library.Import(Preview.Read(Original),"A","Déclaré",null);
                library.BindChrome(true,1,"Default");
                library.Import(Preview.Read(Variant),"A","Nouveau libellé",null);
                Check(JsonSerializer.Serialize(library.PersonalState()).Contains("\"sourceProfiles\":[{\"source\":1,\"id\":\"Default\",\"confirmed\":1}]"),"association conservée après réimport");
                library.BindChrome(true,1,"Profile 1");
            }
            using var reopened=new Library(file,true);
            Check(JsonSerializer.Serialize(reopened.PersonalState()).Contains("\"sourceProfiles\":[{\"source\":1,\"id\":\"Profile 1\",\"confirmed\":1}]"),"réassociation persistante");
            return 0;
        }
        var app=new Application { ShutdownMode=ShutdownMode.OnExplicitShutdown };
        int exit=1;
        app.Startup+=async (_,_)=>{
            try { Data(); await WindowTests(); exit=0; }
            catch(Exception e) { Console.Error.WriteLine(e); }
            finally { app.Shutdown(); }
        };
        app.Run();
        return exit;
    }
    static void Data()
    {
        var path=Path.Combine(Root,"contrats.sqlite");
        using var lib=new Library(path);
        var a=Preview.Read(Original);
        var b=Preview.Read(Variant);
        Check(a.Entries.Select(e=>e.Parent).SequenceEqual(new int?[]{null,1,1,3,null,5}),"hiérarchie et ordre, dossiers homonymes");
        Check(a.Entries[1].Title=="Été 🌿" && a.Entries[1].Url=="https://example.org/a%20b?x=1&y=2#fin","Unicode et URL exacte");
        Check(a.Entries[0].Added==1600000000 && a.Entries[3].Modified==1600000002 && a.Entries[4].Added==null && a.Warnings.Count==2,"dates et exclusions");
        Check(lib.Import(a,"A","Profil 1") && !lib.Import(a,"A","Profil 1"),"import identique sans effet");
        Check(lib.Import(a,"B","Profil 2") && lib.Import(b,"A","Profil 1"),"seconde source et remplacement");
        using var db=new SqliteConnection("Data Source="+path);
        db.Open();
        long Count(string sql) { using var cmd=db.CreateCommand(); cmd.CommandText=sql; return (long)cmd.ExecuteScalar()!; }
        Check(Count("SELECT count(*) FROM resource")==3 && Count("SELECT count(*) FROM provenance")==5,"identité commune et provenance du retrait");
        Check(Count("SELECT count(*) FROM occurrence WHERE source=1")==3 && Count("SELECT count(*) FROM occurrence WHERE source=2")==6,"dernier état indépendant par source");
        using(var trigger=db.CreateCommand()) {
            trigger.CommandText="CREATE TRIGGER panne BEFORE INSERT ON occurrence WHEN new.id=2 BEGIN SELECT RAISE(ABORT,'test rollback'); END";
            trigger.ExecuteNonQuery();
        }
        try { lib.Import(a,"A","Profil changé"); throw new Exception("Échec attendu"); } catch(SqliteException) {}
        Check(!lib.Import(b,"A","Profil 1") && Count("SELECT count(*) FROM occurrence WHERE source=1")==3 && Count("SELECT count(*) FROM source WHERE profile='Profil changé'")==0,"rollback et empreinte conservée");
    }
    static string Snapshot(SqliteConnection db, bool retainedOnly=false)
    {
        var rows=new List<object?[]>();
        foreach(var table in new[]{"source","occurrence","resource","provenance"})
        {
            using var cmd=db.CreateCommand();
            var filter=retainedOnly ? table switch { "source"=>" WHERE id=2","occurrence"=>" WHERE source=2",_=>"" } : "";
            cmd.CommandText=$"SELECT * FROM {table}{filter} ORDER BY rowid";
            using var reader=cmd.ExecuteReader();
            while(reader.Read()) {
                var row=new object[reader.FieldCount];
                reader.GetValues(row);
                rows.Add(row);
            }
        }
        return JsonSerializer.Serialize(rows);
    }
    [DllImport("user32.dll")]
    static extern bool PostMessage(IntPtr window,uint message,IntPtr key,IntPtr flags);

    // Le sélecteur Windows et la confirmation sont pilotés depuis un thread distinct du dispatcher.
    static Task NativeDialog(string title,string? file=null,string? button=null) => Task.Run(async ()=>{
        var match=new AndCondition(new PropertyCondition(AutomationElement.ProcessIdProperty,Environment.ProcessId),
            new PropertyCondition(AutomationElement.NameProperty,title));
        for(int i=0;i<150;i++)
        {
            var owner=AutomationElement.RootElement.FindFirst(TreeScope.Children,new PropertyCondition(AutomationElement.ProcessIdProperty,Environment.ProcessId));
            var dialog=owner?.FindFirst(TreeScope.Subtree,match);
            if(dialog==null) { await Task.Delay(100); continue; }
            if(file!=null)
            {
                var edit=dialog.FindFirst(TreeScope.Descendants,new AndCondition(
                    new PropertyCondition(AutomationElement.ControlTypeProperty,ControlType.Edit),
                    new PropertyCondition(AutomationElement.AutomationIdProperty,"1148")));
                edit??=dialog.FindFirst(TreeScope.Descendants,new PropertyCondition(AutomationElement.AutomationIdProperty,"1148"));
                if(edit==null) { await Task.Delay(100); continue; }
                ((ValuePattern)edit.GetCurrentPattern(ValuePattern.Pattern)).SetValue(Path.GetFullPath(file));
            }
            if(button==null)
            {
                var handle=(IntPtr)dialog.Current.NativeWindowHandle;
                PostMessage(handle,0x100,(IntPtr)27,IntPtr.Zero);
                PostMessage(handle,0x101,(IntPtr)27,IntPtr.Zero);
            }
            else
            {
                var control=dialog.FindFirst(TreeScope.Descendants,new AndCondition(new PropertyCondition(AutomationElement.ControlTypeProperty,ControlType.Button),new PropertyCondition(AutomationElement.AutomationIdProperty,button)));
                if(control==null) { await Task.Delay(100); continue; }
                ((InvokePattern)control.GetCurrentPattern(InvokePattern.Pattern)).Invoke();
            }
            return;
        }
        throw new Exception("Dialogue Windows introuvable : "+title);
    });
    static async Task WindowTests()
    {
        var dir=Path.Combine(Root,"fenetre");
        MainWindow Open() { var w=new MainWindow(dir,()=>Original); w.Show(); return w; }
        var window=Open();
        WebView2 View()=>(WebView2)window.Content;
        Task<string> Js(string js)=>View().ExecuteScriptAsync(js);
        async Task Until(string js)
        {
            for(int i=0;i<120;i++) {
                if(View().CoreWebView2!=null && await Js(js)=="true") return;
                await Task.Delay(150);
            }
            throw new Exception("État non atteint : "+js+" · "+await Js("document.body.innerText.slice(-1600)"));
        }
        async Task Snap(string name) {
            Directory.CreateDirectory(Root);
            using var f=File.Create(Path.Combine(Root,name+".png"));
            await View().CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,f);
        }
        await Until("document.querySelector('#heading')?.textContent==='Mon univers'");
        await Js("document.getElementById('import').click()");
        await Until("document.querySelector('dialog').open && document.querySelector('#fields').textContent.includes('3 lien(s)')");
        await Js("document.querySelector('#cancel').click()");
        await Until("!document.querySelector('dialog').open && sources.length===0");
        await Js("document.getElementById('import').click()");
        await Until("document.querySelector('dialog').open");
        await Js("document.querySelector('#profileName').value='Démo';document.querySelector('#form').requestSubmit()");
        await Until("document.querySelector('#heading').textContent==='atelier'");
        await Js("document.querySelector('.arrow').click();document.querySelector('#entry-1-2').click()");
        await Until("document.querySelector('#fiche')?.textContent==='Été 🌿' && document.activeElement.id==='entry-1-2'");
        await Js("document.querySelector('#arrow-1-3').click();document.querySelector('#entry-1-4').click()");
        await Until("document.querySelector('#fiche').textContent.includes('<img') && !document.querySelector('#detail img')");
        await Js("document.querySelector('#entry-1-2').click()");
        await Snap("ouverte");
        foreach(var side in new[]{"left","right","left","right"}) {
            await Js($"document.querySelector('#{side}Toggle').click()");
            await Until("['left','right'].every(s=>!document.querySelector('#shell').classList.contains(s+'-fold') || Math.round(document.querySelector('#'+s+'Panel').getBoundingClientRect().width)===52)");
            if(await Js("prefs.l && prefs.r")=="true") await Snap("repliee");
        }
        await Js("document.querySelector('#leftToggle').click();document.querySelector('#rightToggle').click();document.querySelector('[data-detail-part=infos]').click()");
        await Until("prefs.l && !prefs.r && document.activeElement.id==='infos'");
        await Js("document.querySelector('#leftRail button:last-child').click();document.querySelector('#theme').click()");
        foreach(int size in new[]{14,24}) {
            await Js($"document.querySelector('#size').value={size};document.querySelector('#size').dispatchEvent(new Event('input'));document.querySelector('#size').dispatchEvent(new Event('change'))");
            await Until($"getComputedStyle(document.body).fontSize==='{size}px'");
        }
        window.Width=900;
        await Until("innerWidth<950 && document.querySelector('#scopes').getBoundingClientRect().right<=innerWidth");
        await Task.Delay(300);
        window.Close();
        window=Open();
        await Until("document.querySelector('#heading')?.textContent==='Mon univers' && prefs.l && prefs.dark && prefs.size===24 && sources.length===1 && entries.length===6");
        window.Close();
        window=new MainWindow(dir);
        window.Show();
        await Until("sources.length===1");
        async Task Choose(string file,bool valid=true)
        {
            var native=NativeDialog("Importer des favoris Netscape",file,"1");
            await Js("document.getElementById('import').click()");
            await native;
            await Until(valid ? "document.querySelector('dialog').open" : "document.querySelector('#status').textContent.includes('Netscape/Chrome')");
        }
        Task<string> Submit(string name)=>Js($"document.querySelector('#sourceName').value='{name}';document.querySelector('#form').requestSubmit()");
        await Choose(Original);
        await Submit("Temoin");
        await Until("sources.length===2 && !document.querySelector('dialog').open");
        using var db=new SqliteConnection("Data Source="+Path.Combine(dir,"bibliotheque.sqlite"));
        db.Open();
        var before=Snapshot(db);
        var retained=Snapshot(db,true);
        await Choose("fixtures/glossaire.html",false);
        Check(Snapshot(db)==before,"glossaire refusé, toutes lignes identiques");
        await Choose("fixtures/vide.html");
        async Task Decline(string name,string? button)
        {
            var answer=NativeDialog("Confirmer le remplacement",button:button);
            await Submit(name);
            await answer;
            await Until("document.querySelector('dialog').open");
            Check(Snapshot(db)==before,"remplacement refusé ou annulé : toutes les lignes identiques");
        }
        await Decline("atelier","7"); // IDNO
        await Decline("Temoin",null); // Échap
        await Js("document.querySelector('#cancel').click()");
        await Until("!document.querySelector('dialog').open");
        await Choose("fixtures/exclus.html");
        await Decline("atelier","2"); // IDCANCEL
        await Js("document.querySelector('#cancel').click()");
        await Until("!document.querySelector('dialog').open");
        await Choose("fixtures/vide.html");
        var yes=NativeDialog("Confirmer le remplacement",button:"6");
        await Submit("atelier");
        await yes;
        await Until("!document.querySelector('dialog').open && entries.length===6");
        Check(Snapshot(db,true)==retained,"remplacement confirmé : témoin, ressources et provenances intacts");
        var after=Snapshot(db);
        await Choose("fixtures/vide.html");
        await Submit("atelier");
        await Until("!document.querySelector('dialog').open && document.querySelector('#status').textContent.includes('identique')");
        Check(Snapshot(db)==after,"vide identique sans confirmation et sans écriture");
        window.Close();
        Check(true,"fenêtre WebView2, aperçu, annulation, sélection, rendu inerte, rails/focus, taille, thème et réouverture");
    }
}
