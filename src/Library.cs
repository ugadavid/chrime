using Microsoft.Data.Sqlite;
using System.IO;

namespace Chrime;

internal sealed partial class Library : IDisposable
{
    readonly SqliteConnection db;
    readonly bool withIcons;
    public Library(string path,bool personal=false)
    {
        withIcons=personal;
        db = new(new SqliteConnectionStringBuilder { DataSource = path, ForeignKeys = true }.ToString());
        db.Open();
        var version = (long)Scalar("PRAGMA user_version")!;
        if (version == (personal?7:1)) return;
        if (version != 0 || (long)Scalar("SELECT count(*) FROM sqlite_master")! != 0)
            throw new InvalidDataException("Format de bibliothèque inconnu. Ouverture interrompue.");
        using var tx = db.BeginTransaction();
        Exec("""
            CREATE TABLE source(id INTEGER PRIMARY KEY,name TEXT UNIQUE NOT NULL,profile TEXT,hash TEXT NOT NULL,imported TEXT NOT NULL);
            CREATE TABLE resource(id INTEGER PRIMARY KEY AUTOINCREMENT,url TEXT UNIQUE COLLATE BINARY NOT NULL);
            CREATE TABLE occurrence(source INTEGER REFERENCES source,id INTEGER,parent INTEGER,title TEXT NOT NULL,resource INTEGER REFERENCES resource,added INTEGER,modified INTEGER,PRIMARY KEY(source,id),FOREIGN KEY(source,parent) REFERENCES occurrence(source,id));
            CREATE TABLE provenance(source INTEGER REFERENCES source,resource INTEGER REFERENCES resource,profile TEXT,title TEXT,path TEXT,added INTEGER,modified INTEGER,lastSeen TEXT,PRIMARY KEY(source,resource));
            CREATE TABLE preference(id INTEGER PRIMARY KEY CHECK(id=1),l INTEGER,r INTEGER,dark INTEGER,size INTEGER);
            PRAGMA user_version=1;
            """,tx);
        if(personal)Exec(PersonalSchema,tx);
        tx.Commit();
    }
    SqliteCommand Cmd(string sql, SqliteTransaction? tx, params object?[] values)
    {
        var cmd = db.CreateCommand();
        cmd.Transaction = tx;
        cmd.CommandText = sql;
        for(int i=0;i<values.Length;i++) cmd.Parameters.AddWithValue("$p"+i,values[i] ?? DBNull.Value);
        return cmd;
    }
    object? Scalar(string sql, SqliteTransaction? tx=null, params object?[] values)
    { using var cmd=Cmd(sql,tx,values); return cmd.ExecuteScalar(); }
    void Exec(string sql, SqliteTransaction? tx, params object?[] values)
    { using var cmd=Cmd(sql,tx,values); cmd.ExecuteNonQuery(); }
    List<Dictionary<string,object?>> Rows(string sql)
    {
        using var cmd=Cmd(sql,null);
        using var reader=cmd.ExecuteReader();
        var rows=new List<Dictionary<string,object?>>();
        while(reader.Read())
        {
            var row=new Dictionary<string,object?>();
            for(int i=0;i<reader.FieldCount;i++) row[reader.GetName(i)]=reader.IsDBNull(i)?null:reader.GetValue(i);
            rows.Add(row);
        }
        return rows;
    }
    public object State() => new {
        sources=Rows("SELECT id,name,profile,imported,hash FROM source ORDER BY id"),
        entries=Rows("SELECT o.*,r.url FROM occurrence o LEFT JOIN resource r ON r.id=o.resource ORDER BY source,o.id"),
        prefs=Rows("SELECT * FROM preference").FirstOrDefault()
    };
    public void Prefs(bool l,bool r,bool dark,int size)
    {
        if(size is <14 or >24) throw new InvalidDataException("Taille hors limites.");
        Exec("INSERT OR REPLACE INTO preference VALUES(1,$p0,$p1,$p2,$p3)",null,l,r,dark,size);
    }
    public string? SourceHash(string name) => Scalar("SELECT hash FROM source WHERE name=$p0",null,name) as string;

    public bool Import(Preview data,string name,string? profile,string? confirmedHash=null)
    {
        if(string.IsNullOrWhiteSpace(name) || name.Length>120 || profile?.Length>120 || name.Any(char.IsControl) || profile?.Any(char.IsControl)==true)
            throw new InvalidDataException("Nom ou profil invalide (120 caractères maximum).");
        using var tx=db.BeginTransaction();
        var previous=Scalar("SELECT hash FROM source WHERE name=$p0",tx,name) as string;
        if(previous==data.Hash) return false;
        if(previous!=null && data.Entries.All(e=>e.Url==null) && previous!=confirmedHash)
            throw new InvalidDataException("Le remplacement sans favori importable doit être confirmé. Validez à nouveau.");
        var now=DateTimeOffset.UtcNow.ToString("O");
        Exec("""
            INSERT INTO source(name,profile,hash,imported) VALUES($p0,$p1,$p2,$p3)
            ON CONFLICT(name) DO UPDATE SET profile=excluded.profile, hash=excluded.hash, imported=excluded.imported
            """,tx,name,profile,data.Hash,now);
        var source=Scalar("SELECT id FROM source WHERE name=$p0",tx,name);
        if(withIcons)Exec("DELETE FROM source_icon WHERE source=$p0",tx,source);
        Exec("DELETE FROM occurrence WHERE source=$p0",tx,source);
        var folders=new Dictionary<int,string>();
        foreach(var e in data.Entries)
        {
            var path=e.Parent is int parent ? folders[parent] : "";
            object? resource=null;
            if(e.Url is null) folders[e.Id]=path + "/" + e.Title;
            else
            {
                Exec("INSERT INTO resource(url) VALUES($p0) ON CONFLICT(url) DO NOTHING",tx,e.Url);
                resource=Scalar("SELECT id FROM resource WHERE url=$p0",tx,e.Url);
                if(withIcons && e.Icon!=null)Exec("INSERT OR IGNORE INTO source_icon VALUES($p0,$p1,$p2)",tx,source,resource,StoreIcon(e.Icon,tx));
                Exec("INSERT OR REPLACE INTO provenance VALUES($p0,$p1,$p2,$p3,$p4,$p5,$p6,$p7)",tx,source,resource,profile,e.Title,path,e.Added,e.Modified,now);
            }
            Exec("INSERT INTO occurrence VALUES($p0,$p1,$p2,$p3,$p4,$p5,$p6)",tx,source,e.Id,e.Parent,e.Title,resource,e.Added,e.Modified);
        }
        tx.Commit();
        return true;
    }
    public void Dispose()=>db.Dispose();
}
