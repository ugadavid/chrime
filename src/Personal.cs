using System.Globalization;
using System.IO;
using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.Data.Sqlite;

namespace Chrime;

internal sealed partial class Library
{
    const string PersonalSchema = """
        CREATE TABLE folder(id INTEGER PRIMARY KEY AUTOINCREMENT, parent INTEGER REFERENCES folder, name TEXT NOT NULL,
            icon TEXT NOT NULL,color TEXT NOT NULL,note TEXT NOT NULL,date TEXT,created TEXT NOT NULL,modified TEXT NOT NULL,
            position INTEGER NOT NULL DEFAULT 0,CHECK(parent IS NULL OR parent<>id));
        CREATE TRIGGER folder_acyclic BEFORE UPDATE OF parent ON folder WHEN NEW.parent IS NOT NULL BEGIN
          SELECT RAISE(ABORT,'Un dossier ne peut pas devenir son propre descendant.')
          WHERE NEW.parent IN (WITH RECURSIVE branch(id) AS (SELECT NEW.id UNION ALL
            SELECT f.id FROM folder f JOIN branch b ON f.parent=b.id) SELECT id FROM branch);
        END;
        CREATE TABLE personal(resource INTEGER PRIMARY KEY REFERENCES resource,name TEXT NOT NULL,note TEXT NOT NULL,
            tags TEXT NOT NULL,date TEXT,created TEXT NOT NULL,modified TEXT NOT NULL);
        CREATE TABLE association(folder INTEGER NOT NULL REFERENCES folder,resource INTEGER NOT NULL REFERENCES resource,
            position INTEGER NOT NULL CHECK(position>=0),PRIMARY KEY(folder,resource),UNIQUE(folder,position));
        CREATE TRIGGER folder_position AFTER INSERT ON folder BEGIN UPDATE folder SET position=(SELECT coalesce(max(position),-1)+1 FROM folder WHERE parent IS NEW.parent AND id<>NEW.id) WHERE id=NEW.id; END;
        CREATE TRIGGER folder_reparent AFTER UPDATE OF parent ON folder WHEN OLD.parent IS NOT NEW.parent BEGIN UPDATE folder SET position=(SELECT coalesce(max(position),-1)+1 FROM folder WHERE parent IS NEW.parent AND id<>NEW.id) WHERE id=NEW.id; END;
        CREATE TABLE pin(kind TEXT NOT NULL,id INTEGER NOT NULL,PRIMARY KEY(kind,id));
        CREATE TABLE bin(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT NOT NULL,at TEXT NOT NULL);
        CREATE TABLE hidden(kind TEXT NOT NULL,id INTEGER NOT NULL,entry INTEGER REFERENCES bin,PRIMARY KEY(kind,id));
        CREATE TABLE source_chrome(source INTEGER PRIMARY KEY REFERENCES source,id TEXT NOT NULL,confirmed INTEGER NOT NULL DEFAULT 1 CHECK(confirmed IN(0,1)));
        CREATE TABLE resource_chrome(resource INTEGER PRIMARY KEY REFERENCES resource ON DELETE CASCADE,id TEXT NOT NULL,confirmed INTEGER NOT NULL DEFAULT 1 CHECK(confirmed IN(0,1)));
        CREATE TABLE opened(resource INTEGER PRIMARY KEY REFERENCES resource ON DELETE CASCADE,id TEXT NOT NULL,at TEXT NOT NULL);
        CREATE TABLE icon_image(hash TEXT PRIMARY KEY NOT NULL,pixels BLOB NOT NULL CHECK(length(pixels)=2304));
        CREATE TABLE manual_icon(resource INTEGER PRIMARY KEY REFERENCES resource ON DELETE CASCADE,hash TEXT NOT NULL REFERENCES icon_image);
        CREATE TABLE source_icon(source INTEGER NOT NULL REFERENCES source,resource INTEGER NOT NULL REFERENCES resource,hash TEXT NOT NULL REFERENCES icon_image,PRIMARY KEY(source,resource));
        CREATE INDEX source_icon_resource ON source_icon(resource,source);
        PRAGMA user_version=7;
        """;

    public object PersonalState() => new {
        canUndo=back.Count>0,canRedo=forward.Count>0,
        recent=Rows("SELECT resource AS id,at FROM opened ORDER BY at DESC"),
        sourceProfiles=Rows("SELECT * FROM source_chrome"),
        resourceProfiles=Rows("SELECT * FROM resource_chrome"),
        pins=Rows("SELECT p.* FROM pin p WHERE NOT EXISTS(SELECT 1 FROM hidden h WHERE h.kind=p.kind AND h.id=p.id) ORDER BY p.rowid"),
        trash=Rows("SELECT * FROM bin ORDER BY id"),
        folders=Rows("SELECT * FROM folder WHERE id NOT IN (SELECT id FROM hidden WHERE kind='f') ORDER BY position,id"),
        links=Rows("""
            SELECT r.id,r.url,(SELECT hash FROM manual_icon WHERE resource=r.id) AS manualIcon,
                coalesce((SELECT hash FROM manual_icon WHERE resource=r.id),(SELECT hash FROM source_icon WHERE resource=r.id ORDER BY source LIMIT 1)) AS siteIcon,coalesce(p.name,(SELECT v.title FROM provenance v WHERE v.resource=r.id
                ORDER BY v.lastSeen DESC,v.source LIMIT 1),r.url) AS name,
                coalesce(p.note,'') AS note,coalesce(p.tags,'[]') AS tags,p.date,p.created,p.modified,d.sourceAdded
            FROM resource r LEFT JOIN personal p ON p.resource=r.id
            LEFT JOIN (
                SELECT resource,min(added) AS sourceAdded FROM (
                    SELECT resource,added FROM occurrence UNION ALL SELECT resource,added FROM provenance
                ) WHERE resource IS NOT NULL AND typeof(added)='integer'
                    AND added BETWEEN -62135596800 AND 253402300799 GROUP BY resource
            ) d ON d.resource=r.id
            WHERE r.id NOT IN (SELECT id FROM hidden WHERE kind='r') ORDER BY r.id
            """),
        associations=Rows("SELECT * FROM association WHERE folder NOT IN (SELECT id FROM hidden WHERE kind='f') AND resource NOT IN (SELECT id FROM hidden WHERE kind='r') ORDER BY folder,position"),
        origins=Rows("SELECT p.resource,p.source AS sourceId,s.name AS source,p.profile,p.path,p.added,p.modified,p.lastSeen,s.imported FROM provenance p JOIN source s ON s.id=p.source ORDER BY p.resource,p.source")
    };

    public void BindChrome(bool source,long key,string id)
    {
        var sql=source ? "INSERT OR REPLACE INTO source_chrome(source,id) VALUES($p0,$p1)" : "INSERT OR REPLACE INTO resource_chrome(resource,id) VALUES($p0,$p1)";
        Exec(sql,null,key,id);
    }

    public string OpenUrl(long key) => Scalar("SELECT url FROM resource WHERE id=$p0 AND NOT EXISTS(SELECT 1 FROM hidden WHERE kind='r' AND id=$p0)",null,key) as string
        ?? throw new InvalidDataException("Ressource indisponible.");

    public void BindResourceProfiles(IEnumerable<long> keys,string profile)
    {
        var resources=keys.Distinct().ToArray();
        if(resources.Length==0) throw new InvalidDataException("Sélectionnez au moins un lien.");
        using var tx=db.BeginTransaction();
        foreach(var key in resources){
            if(Scalar("SELECT 1 FROM resource WHERE id=$p0 AND NOT EXISTS(SELECT 1 FROM hidden WHERE kind='r' AND id=$p0)",tx,key)==null)
                throw new InvalidDataException("Ressource indisponible.");
            Exec("INSERT INTO resource_chrome(resource,id,confirmed) VALUES($p0,$p1,1) ON CONFLICT(resource) DO UPDATE SET id=excluded.id,confirmed=1",tx,key,profile);
        }
        tx.Commit();
    }

    public void Opened(long key,string id) => Exec("INSERT OR REPLACE INTO opened VALUES($p0,$p1,$p2)",null,key,id,DateTimeOffset.UtcNow.ToString("O"));

    public long WritePersonal(string command,JsonElement data)
    {
        string Field(string key,int limit){
            var value=data.GetProperty(key).GetString()??"";
            if(value.Length>limit) throw new InvalidDataException("Champ trop long : "+key);
            return value;
        }
        long? Id(string key){
            var el=data.GetProperty(key);
            if(el.ValueKind==JsonValueKind.Null)return null;
            var id=el.GetInt64();
            if(id<1)throw new InvalidDataException("Identifiant invalide.");
            return id;
        }
        using var tx=db.BeginTransaction();
        void Associate(long resource,long folder) => Exec("""
            INSERT INTO association(folder,resource,position)
            SELECT $p0,$p1,coalesce(max(position)+1,0) FROM association WHERE folder=$p0
            ON CONFLICT(folder,resource) DO NOTHING
            """,tx,folder,resource);
        var id=Id("id");
        if(command=="associate"){
            Associate(id??throw new InvalidDataException("Ressource requise."),Id("folder")??throw new InvalidDataException("Dossier requis."));
            tx.Commit();return id.Value;
        }
        var name=Field("name",4096).Trim();
        if(name.Length==0)throw new InvalidDataException("Nom requis.");
        var note=Field("note",16000);
        var date=Field("date",10);
        if(date.Length>0 && !DateOnly.TryParseExact(date,"yyyy-MM-dd",CultureInfo.InvariantCulture,DateTimeStyles.None,out _))
            throw new InvalidDataException("Date invalide.");
        var now=DateTimeOffset.UtcNow.ToString("O");
        object? origin=date.Length==0?null:date;
        if(command=="folder"){
            var parent=Id("folder");var icon=Field("icon",64);var color=Field("color",7);
            if(!Regex.IsMatch(color,"^#[0-9a-fA-F]{6}$"))throw new InvalidDataException("Couleur invalide.");
            if(id==null){
                Exec("INSERT INTO folder(parent,name,icon,color,note,date,created,modified) VALUES($p0,$p1,$p2,$p3,$p4,$p5,$p6,$p6)",tx,parent,name,icon,color,note,origin,now);
                id=(long)Scalar("SELECT last_insert_rowid()",tx)!;
            }else{
                if(Scalar("SELECT id FROM folder WHERE id=$p0",tx,id)==null)throw new InvalidDataException("Dossier introuvable.");
                Exec("UPDATE folder SET parent=$p0,name=$p1,icon=$p2,color=$p3,note=$p4,date=$p5,modified=$p6 WHERE id=$p7",tx,parent,name,icon,color,note,origin,now,id);
            }
        }else if(command=="resource"){
            var url=Field("url",8192);
            if(!Preview.Allowed(url))throw new InvalidDataException("URL HTTP(S) absolue sans identifiants requise.");
            var tags=Field("tags",4096).Split(',',StringSplitOptions.RemoveEmptyEntries|StringSplitOptions.TrimEntries).Distinct();
            if(id==null){
                Exec("INSERT INTO resource(url) VALUES($p0) ON CONFLICT(url) DO NOTHING",tx,url);
                id=(long)Scalar("SELECT id FROM resource WHERE url=$p0",tx,url)!;
                Exec("DELETE FROM hidden WHERE kind='r' AND id=$p0 AND entry IS NULL",tx,id);
                if(Scalar("SELECT 1 FROM hidden WHERE kind='r' AND id=$p0",tx,id)!=null)throw new InvalidDataException("Cette fiche a été supprimée du classement personnel.");
                if(Scalar("SELECT resource FROM personal WHERE resource=$p0",tx,id)!=null)
                    throw new InvalidDataException("Cette URL a déjà une fiche personnelle. Modifiez sa fiche existante.");
                if(Id("folder") is long folder)Associate(id.Value,folder);
            }else{
                var previous=Scalar("SELECT url FROM resource WHERE id=$p0",tx,id) as string??throw new InvalidDataException("Ressource introuvable.");
                if(previous!=url && Scalar("SELECT 1 FROM provenance WHERE resource=$p0 LIMIT 1",tx,id)!=null)
                    throw new InvalidDataException("Cette URL est référencée par une source importée.");
                if(previous!=url)Exec("UPDATE resource SET url=$p0 WHERE id=$p1",tx,url,id);
            }
            Exec("""
                INSERT INTO personal VALUES($p0,$p1,$p2,$p3,$p4,$p5,$p5)
                ON CONFLICT(resource) DO UPDATE SET name=excluded.name,note=excluded.note,tags=excluded.tags,
                    date=excluded.date,modified=excluded.modified
                """,tx,id,name,note,JsonSerializer.Serialize(tags),origin,now);
        }else throw new InvalidDataException("Commande inconnue.");
        tx.Commit();return id!.Value;
    }
}
