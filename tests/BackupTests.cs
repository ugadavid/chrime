using System.IO;
using System.Security.Cryptography;
using System.Text.Json;
using Chrime;
using Microsoft.Data.Sqlite;

internal static class BackupTests
{
    public static void Run(string root)
    {
        var archive=Path.Combine(root,"origine.chrime");
        var target=Path.Combine(root,"destination.sqlite");
        string State(Library l)=>JsonSerializer.Serialize(new[]{l.State(),l.PersonalState()});
        void Check(bool ok,string label){if(!ok)throw new Exception(label);Console.WriteLine("OK "+label);}
        using(var source=new Library(Path.Combine(root,"source.sqlite"),true)){
            source.Import(Preview.Read("fixtures/atelier.html"),"A","Travail");
            source.Import(Preview.Read("fixtures/atelier.html"),"B","Essai");
            using(var db=new SqliteConnection("Data Source="+Path.Combine(root,"source.sqlite"))){
                db.Open();using var c=db.CreateCommand();
                c.CommandText="""
                    INSERT INTO folder(id,parent,name,icon,color,note,date,created,modified) VALUES(1,NULL,'Atelier','F','#dddddd','Note','2026-12-04','2026-12-04','2026-12-04'),(2,1,'Branche','F','#dddddd','','2026-12-04','2026-12-04','2026-12-04');
                    INSERT INTO personal VALUES(1,'Partagée','Commentaire','["essai"]','2026-12-04','2026-12-04','2026-12-04');
                    INSERT INTO association VALUES(1,1,0),(2,1,0);
                    INSERT INTO pin VALUES('r',1);
                    INSERT INTO bin VALUES(1,'Notes','2026-12-04');
                    INSERT INTO hidden VALUES('r',2,1);
                    """;
                c.ExecuteNonQuery();
            }
            source.BindChrome(true,1,"Default");source.BindChrome(false,1,"Default");source.Opened(1,"Default");
            source.SaveBackup(archive);
        }
        using var dest=new Library(target,true);
        dest.Import(Preview.Read("fixtures/atelier-variante.html"),"Témoin",null);
        var original=State(dest);
        Check(dest.RestoreBackup(archive,()=>false)==null&&original==State(dest),"annulation avant remplacement");
        var bytes=File.ReadAllBytes(archive);
        void Reject(byte[] content,string label){
            var bad=Path.Combine(root,"invalide.chrime");File.WriteAllBytes(bad,content);
            bool refused=false;
            try{dest.RestoreBackup(bad,()=>throw new Exception("Confirmation prématurée"));}
            catch(IOException){refused=true;}catch(InvalidDataException){refused=true;}catch(SqliteException){refused=true;}
            Check(refused&&original==State(dest),label);
        }
        Reject(bytes[..62],"sauvegarde tronquée");
        var unknown=(byte[])bytes.Clone();unknown[15]=(byte)'9';Reject(unknown,"version inconnue");
        var payload=Path.Combine(root,"alteree.sqlite");const int offset=17+32;
        foreach(var sql in new[]{"DROP TABLE bin","UPDATE association SET resource=999","UPDATE folder SET parent=2 WHERE id=1","UPDATE pin SET id=999"}){
            File.WriteAllBytes(payload,bytes[offset..]);
            using(var db=new SqliteConnection("Data Source="+payload+";Pooling=False;Foreign Keys=False")){
                db.Open();using var c=db.CreateCommand();c.CommandText=sql.Contains("parent=2")?"DROP TRIGGER folder_acyclic;"+sql:sql;c.ExecuteNonQuery();
            }
            var data=File.ReadAllBytes(payload);Reject([..bytes[..17],..SHA256.HashData(data),..data],"refus "+sql);
        }
        using(var locker=new SqliteConnection("Data Source="+target+";Pooling=False")){
            locker.Open();using var exclusive=locker.CreateCommand();exclusive.CommandText="BEGIN EXCLUSIVE";
            var failed=false;
            try{dest.RestoreBackup(archive,()=>{exclusive.ExecuteNonQuery();return true;});}
            catch(SqliteException){failed=true;}
            finally{exclusive.CommandText="ROLLBACK";exclusive.ExecuteNonQuery();}
            Check(failed&&State(dest)==original,"verrou pendant la copie de secours : original intact");
        }
        var rescue=dest.RestoreBackup(archive,()=>true)!;
        Check(File.Exists(rescue),"copie de secours présente");
        var restored=State(dest);
        Check(restored.Contains("Partagée")||restored.Contains("Partag\\u00E9e"),"fiche restaurée");
        using(var src=new SqliteConnection("Data Source="+target)){
            src.Open();using var c=src.CreateCommand();c.CommandText="ATTACH DATABASE $p AS original";c.Parameters.AddWithValue("$p",Path.Combine(root,"source.sqlite"));c.ExecuteNonQuery();
            foreach(var t in new[]{"source","occurrence","resource","provenance","personal","folder","association","pin","bin","hidden","opened","sqlite_sequence"}){
                c.CommandText=$"SELECT (SELECT count(*) FROM (SELECT * FROM main.{t} EXCEPT SELECT * FROM original.{t}))+(SELECT count(*) FROM (SELECT * FROM original.{t} EXCEPT SELECT * FROM main.{t}))";
                Check((long)c.ExecuteScalar()! == 0,"égalité complète "+t);
            }
        }
        var attempt=JsonSerializer.SerializeToElement(new{id=1,sourceIds=new[]{1}});
        bool blocked=false;try{dest.CheckRestoredChoice(attempt);}catch(InvalidDataException){blocked=true;}
        Check(blocked,"préférence Default à reconfirmer côté hôte");
        dest.BindChrome(false,1,"Default");dest.CheckRestoredChoice(attempt);
        Check(true,"rattachement explicite accepté");
        dest.RestoreBackup(rescue,()=>true);Check(State(dest)==original,"secours restaurable");
        Console.WriteLine(root);
    }
}
