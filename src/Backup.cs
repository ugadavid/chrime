using System.IO;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.Data.Sqlite;

namespace Chrime;

internal sealed partial class Library
{
    static readonly byte[] BackupHeader = Encoding.ASCII.GetBytes("CHRIME-LIBRARY/2\n");
    static string Scratch(string directory) => Path.Combine(directory, Guid.NewGuid().ToString("N") + ".tmp");
    static void RequireBackup(bool condition,string message)
    {
        if(!condition) throw new InvalidDataException(message);
    }

    public void CheckRestoredChoice(JsonElement item)
    {
        if(item.TryGetProperty("explicit",out var choice)&&choice.ValueKind==JsonValueKind.True)return;
        var resource=item.GetProperty("id").GetInt64();
        var preferred=Scalar("SELECT confirmed FROM resource_chrome WHERE resource=$p0",null,resource);
        if(preferred!=null){
            RequireBackup(Equals(preferred,1L),"Confirmez le profil restauré de cette ressource.");
            return;
        }
        foreach(var source in item.GetProperty("sourceIds").EnumerateArray())
            RequireBackup(!Equals(Scalar("SELECT confirmed FROM source_chrome WHERE source=$p0",null,source.GetInt64()),0L),"Confirmez le profil restauré de la source.");
    }
    public void SaveBackup(string destination)
    {
        RequireBackup(Path.GetExtension(destination).Equals(".chrime",StringComparison.OrdinalIgnoreCase),"Extension .chrime attendue.");
        var snapshot=Scratch(Path.GetDirectoryName(db.DataSource)!);
        var output=Scratch(Path.GetDirectoryName(Path.GetFullPath(destination))!);
        try{
            Exec("VACUUM INTO $p0",null,snapshot);
            using(var file=new FileStream(snapshot,FileMode.Open,FileAccess.Read,FileShare.Read))
            using(var stream=new FileStream(output,FileMode.CreateNew,FileAccess.Write,FileShare.None)){
                stream.Write(BackupHeader);
                stream.Write(SHA256.HashData(file));
                file.Position=0;
                file.CopyTo(stream);
                stream.Flush(true);
            }
            File.Move(output,destination,true);
        }finally{File.Delete(snapshot);File.Delete(output);}
    }

    public string? RestoreBackup(string source,Func<bool> confirm)
    {
        var directory=Path.GetDirectoryName(db.DataSource)!;
        var snapshot=Scratch(directory);
        try{
            using(var input=File.OpenRead(source))
            using(var file=new FileStream(snapshot,FileMode.CreateNew,FileAccess.ReadWrite,FileShare.None)){
                var header=new byte[BackupHeader.Length];input.ReadExactly(header);
                RequireBackup(header.SequenceEqual(BackupHeader),"Format ou version de sauvegarde Chrime inconnu.");
                var expected=new byte[32];input.ReadExactly(expected);
                input.CopyTo(file);file.Position=0;
                RequireBackup(SHA256.HashData(file).SequenceEqual(expected),"Empreinte de sauvegarde incorrecte.");
            }
            using var stage=new SqliteConnection(new SqliteConnectionStringBuilder{DataSource=snapshot,Pooling=false,Mode=SqliteOpenMode.ReadWrite,ForeignKeys=true}.ToString());
            stage.Open();
            using var command=stage.CreateCommand();
            command.CommandText="PRAGMA trusted_schema=OFF";command.ExecuteNonQuery();
            const string schema="SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name";
            using var template=new Library(":memory:",true);
            static string Schema(SqliteConnection c,string query){
                using var cmd=c.CreateCommand();cmd.CommandText=query;using var rows=cmd.ExecuteReader();
                var result=new List<object[]>();while(rows.Read()){var row=new object[4];rows.GetValues(row);result.Add(row);}
                return JsonSerializer.Serialize(result);
            }
            RequireBackup(Schema(stage,schema)==Schema(template.db,schema),"Schéma de bibliothèque incorrect.");
            object? Read(string sql){command.CommandText=sql;return command.ExecuteScalar();}
            RequireBackup(Equals(Read("PRAGMA user_version"),7L),"Version de bibliothèque inconnue.");
            RequireBackup(Equals(Read("PRAGMA integrity_check"),"ok") && Read("PRAGMA foreign_key_check")==null,"Intégrité ou référence incorrecte.");
            RequireBackup(Read("""
                WITH RECURSIVE f(id) AS (SELECT id FROM folder WHERE parent IS NULL UNION SELECT d.id FROM folder d JOIN f ON d.parent=f.id),
                o(source,id) AS (SELECT source,id FROM occurrence WHERE parent IS NULL UNION SELECT d.source,d.id FROM occurrence d JOIN o ON d.parent=o.id AND d.source=o.source)
                SELECT 1 WHERE (SELECT count(*) FROM f)<>(SELECT count(*) FROM folder) OR (SELECT count(*) FROM o)<>(SELECT count(*) FROM occurrence)
                OR EXISTS (SELECT 1 FROM occurrence c JOIN occurrence p ON p.source=c.source AND p.id=c.parent WHERE p.resource IS NOT NULL)
                OR EXISTS (SELECT 1 FROM (SELECT kind,id FROM pin UNION ALL SELECT kind,id FROM hidden) x WHERE
                    CASE x.kind WHEN 'f' THEN NOT EXISTS(SELECT 1 FROM folder WHERE id=x.id) WHEN 'r' THEN NOT EXISTS(SELECT 1 FROM resource WHERE id=x.id) ELSE 1 END)
                OR EXISTS (SELECT 1 FROM personal WHERE NOT json_valid(tags) OR json_type(tags)<>'array')
                OR EXISTS (SELECT 1 FROM personal,json_each(personal.tags) t WHERE t.type<>'text')
                """)==null,"Données de classement incohérentes.");
            // The reference schema supplies trusted identifiers and SQLite affinities.
            foreach(var table in template.Rows("SELECT name FROM sqlite_schema WHERE type='table' AND name NOT LIKE 'sqlite_%'")){
                var name=(string)table["name"]!;
                foreach(var column in template.Rows($"PRAGMA table_info({name})")){
                    var field=(string)column["name"]!;
                    var type=((string)column["type"]!).ToLowerInvariant();
                    var nullable=(long)column["notnull"]! == 0 && (long)column["pk"]! == 0;
                    var valid=nullable?$"typeof({field}) IN ('{type}','null')":$"typeof({field})='{type}'";
                    RequireBackup(Read($"SELECT 1 FROM {name} WHERE NOT ({valid}) LIMIT 1")==null,$"Valeur incorrecte dans {name}.{field}.");
                }
            }
            command.CommandText="SELECT hash,pixels FROM icon_image";
            using(var images=command.ExecuteReader()){
                while(images.Read())RequireBackup(images.GetString(0)==Convert.ToHexString(SHA256.HashData((byte[])images[1])),"Empreinte de favicon incorrecte.");
            }
            command.CommandText="SELECT url FROM resource";
            using(var urls=command.ExecuteReader()){
                while(urls.Read()) RequireBackup(Preview.Allowed(urls.GetString(0)),"URL de ressource invalide.");
            }
            RequireBackup(Read("SELECT 1 FROM folder WHERE length(color)<>7 OR substr(color,1,1)<>'#' OR substr(color,2) GLOB '*[^0-9a-fA-F]*' LIMIT 1")==null,"Couleur de dossier invalide.");
            command.CommandText="UPDATE source_chrome SET confirmed=0;UPDATE resource_chrome SET confirmed=0;DELETE FROM preference;";
            command.ExecuteNonQuery();
            if(!confirm())return null;
            var rescue=Path.Combine(directory,$"Secours-{DateTime.UtcNow:yyyyMMdd-HHmmss}-{Guid.NewGuid():N}.chrime");
            SaveBackup(rescue);
            // SQLite maintains a single write transaction on the destination during online backup.
            stage.BackupDatabase(db);
            back.Clear();forward.Clear();version=null;
            return rescue;
        }finally{File.Delete(snapshot);}
    }
}
