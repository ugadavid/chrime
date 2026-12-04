using System.IO;
using System.Text.Json;
using Chrime;
using Microsoft.Data.Sqlite;

internal static class FaviconTests
{
    public static void Run(string root)
    {
        var fixtures=Path.GetFullPath("fixtures/favicons");
        var path=Path.Combine(root,"icones.sqlite");
        using var lib=new Library(path,true);
        using var query=new SqliteConnection(new SqliteConnectionStringBuilder{DataSource=path}.ToString());query.Open();
        object? Value(string sql){using var c=query.CreateCommand();c.CommandText=sql;return c.ExecuteScalar();}
        void Check(bool ok,string name){if(!ok)throw new Exception(name);Console.WriteLine("OK "+name);}
        Preview Read(string name)=>Preview.Read(Path.Combine(fixtures,name+".html"));
        var original=Read("origine");
        Check(original.Entries.Count==6&&original.Entries.Count(e=>e.Icon!=null)==1,"PNG valide seul accepté ; six liens conservés");
        lib.Import(original,"A",null);lib.Import(Read("temoin"),"B",null);
        Check(Equals(Value("SELECT count(*) FROM icon_image"),1L)&&Equals(Value("SELECT count(*) FROM source_icon"),2L),"deux sources, image dédupliquée");
        var first=(string)Value("SELECT hash FROM source_icon LIMIT 1")!;
        var local=SiteIcon.Pixels(File.ReadAllBytes(Path.Combine(fixtures,"rose.png")))!;
        lib.Record(()=>lib.ManualIcon(1,local));
        var manual=(string)Value("SELECT hash FROM manual_icon")!;
        Check(manual!=first,"image personnelle distincte");
        lib.Recovery(JsonSerializer.SerializeToElement(new{cmd="undo"}));
        Check(Value("SELECT hash FROM manual_icon")==null,"annulation de l’affectation");
        lib.Recovery(JsonSerializer.SerializeToElement(new{cmd="redo"}));
        lib.Import(Read("variante"),"A",null);lib.Import(original,"A",null);
        Check(Equals(Value("SELECT hash FROM manual_icon"),manual),"priorité personnelle conservée après deux réimports");
        var save=Path.Combine(root,"icones.chrime");lib.SaveBackup(save);
        lib.ManualIcon(1,null);Check(Value("SELECT hash FROM manual_icon")==null,"retrait explicite");
        lib.RestoreBackup(save,()=>true);
        Check(Equals(Value("SELECT hash FROM manual_icon"),manual)&&lib.IconPng(manual)!=null&&lib.IconPng(first)!=null,"restauration des images et affectations");
        Console.WriteLine(root);
    }
}
