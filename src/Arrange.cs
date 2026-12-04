using System.IO;
using System.Text.Json;

namespace Chrime;

internal sealed partial class Library
{
    public void Arrange(JsonElement data)
    {
        var operation=data.GetProperty("operation").GetString();
        var items=data.GetProperty("items").EnumerateArray().ToArray();
        if(items.Length==0)throw new InvalidDataException("Sélection vide.");
        long? Number(string key)=>data.TryGetProperty(key,out var v)&&v.ValueKind==JsonValueKind.Number?v.GetInt64():null;
        var dest=Number("dest");
        var from=Number("from");
        using var tx=db.BeginTransaction();
        void Require(bool ok,string message){if(!ok)throw new InvalidDataException(message);}
        if(dest!=null)Require(Scalar("SELECT id FROM folder WHERE id=$p0",tx,dest)!=null,"Destination introuvable.");
        if(operation=="copySource"){
            if(dest==null || Scalar("SELECT 1 FROM hidden WHERE kind='f' AND id=$p0",tx,dest)!=null)throw new InvalidDataException("Dossier de destination requis.");
            var now=DateTimeOffset.UtcNow.ToString("O");
            long Folder(long parent,string title){
                Exec("INSERT INTO folder(parent,name,icon,color,note,created,modified) VALUES($p0,$p1,'📁','#d4a36a','',$p2,$p2)",tx,parent,title,now);
                return (long)Scalar("SELECT last_insert_rowid()",tx)!;
            }
            foreach(var sourceGroup in items.GroupBy(i=>i.GetProperty("source").GetInt64())){
                var source=sourceGroup.Key;
                var hash=Scalar("SELECT hash FROM source WHERE id=$p0",tx,source) as string;
                Require(hash!=null && sourceGroup.All(i=>i.GetProperty("hash").GetString()==hash),"Source modifiée.");
                var selected=sourceGroup.Select(i=>i.GetProperty("occurrence").GetInt64()).ToHashSet();
                var copied=new Dictionary<long,long>();
                if(selected.Remove(0))copied[0]=Folder(dest.Value,(string)Scalar("SELECT name FROM source WHERE id=$p0",tx,source)!);
                var entries=new List<(long id,long parent,string title,long? resource)>();
                using(var cmd=Cmd("SELECT id,coalesce(parent,0),title,resource FROM occurrence WHERE source=$p0 ORDER BY id",tx,source))
                using(var reader=cmd.ExecuteReader())while(reader.Read())entries.Add((reader.GetInt64(0),reader.GetInt64(1),reader.GetString(2),reader.IsDBNull(3)?null:reader.GetInt64(3)));
                foreach(var e in entries){
                    var direct=selected.Remove(e.id);
                    if(!copied.TryGetValue(e.parent,out var parent)){if(!direct)continue;parent=dest.Value;}
                    if(e.resource is long resource){
                        Require(Scalar("SELECT 1 FROM hidden WHERE kind='r' AND id=$p0",tx,resource)==null,"Une ressource est en corbeille.");
                        Exec("INSERT INTO association SELECT $p0,$p1,coalesce(max(position)+1,0) FROM association WHERE folder=$p0 ON CONFLICT(folder,resource) DO NOTHING",tx,parent,resource);
                    }else copied[e.id]=Folder(parent,e.title);
                }
                Require(selected.Count==0,"Occurrence introuvable.");
            }
            tx.Commit();return;
        }
        var keys=new List<(string kind,long id)>();
        foreach(var item in items){
            var kind=item.GetProperty("kind").GetString();
            var id=item.GetProperty("id").GetInt64();
            if(item.TryGetProperty("source",out var source)){
                Require(kind=="r" && operation is "attach" or "tag","La source est en lecture seule.");
                Require(Scalar("SELECT 1 FROM occurrence o JOIN source s ON s.id=o.source WHERE s.id=$p0 AND s.hash=$p1 AND o.id=$p2 AND o.resource=$p3",tx,source.GetInt64(),item.GetProperty("hash").GetString(),item.GetProperty("occurrence").GetInt64(),id)!=null,"La sélection importée a changé.");
            }
            Require(kind is "r" or "f","Sélection incompatible.");
            Require(Scalar(kind=="r"?"SELECT id FROM resource WHERE id=$p0":"SELECT id FROM folder WHERE id=$p0",tx,id)!=null,"Élément introuvable.");
            Require(Scalar("SELECT 1 FROM hidden WHERE kind=$p0 AND id=$p1",tx,kind,id)==null,"Cette fiche est retirée du classement personnel.");
            keys.Add((kind!,id));
        }
        keys=keys.Distinct().ToList();
        if(operation is "before" or "after"){
            long target=Number("target")??throw new InvalidDataException("Frère requis.");
            var kind=keys[0].kind;
            Require(keys.All(k=>k.kind==kind),"Choisissez des frères de même type.");
            string sql=kind=="f"?"SELECT id FROM folder WHERE parent IS $p0 ORDER BY position,id":"SELECT resource FROM association WHERE folder=$p0 ORDER BY position";
            var order=new List<long>();
            using(var cmd=Cmd(sql,tx,from))using(var reader=cmd.ExecuteReader())while(reader.Read())order.Add(reader.GetInt64(0));
            var moving=keys.Select(k=>k.id).ToHashSet();
            Require(order.Contains(target)&&moving.All(order.Contains)&&!moving.Contains(target),"Choisissez un frère distinct du même dossier.");
            var group=order.Where(moving.Contains).ToList();
            order.RemoveAll(moving.Contains);
            order.InsertRange(order.IndexOf(target)+(operation=="after"?1:0),group);
            if(kind=="r")Exec("UPDATE association SET position=position+(SELECT max(position)+1 FROM association WHERE folder=$p0) WHERE folder=$p0",tx,from);
            for(int i=0;i<order.Count;i++){
                if(kind=="f")Exec("UPDATE folder SET position=$p0 WHERE id=$p1",tx,i,order[i]);
                else Exec("UPDATE association SET position=$p0 WHERE resource=$p1 AND folder=$p2",tx,i,order[i],from);
            }
        }else foreach(var (kind,id) in keys){
            if(kind=="f"){
                Require(operation=="move","Ce lot contient un dossier incompatible avec cette commande.");
                foreach(var other in keys.Where(k=>k.kind=="f"&&k.id!=id))
                    Require(Scalar("WITH RECURSIVE up(id) AS (SELECT parent FROM folder WHERE id=$p0 UNION ALL SELECT f.parent FROM folder f JOIN up ON f.id=up.id) SELECT 1 FROM up WHERE id=$p1",tx,id,other.id)==null,"Sélectionnez seulement la branche parente.");
                Exec("UPDATE folder SET parent=$p0 WHERE id=$p1",tx,dest,id);
                continue;
            }
            if(operation=="tag"){
                var tag=data.GetProperty("tag").GetString()?.Trim();
                Require(!string.IsNullOrEmpty(tag)&&tag.Length<=4096,"Tag non valide.");
                var tags=JsonSerializer.Deserialize<List<string>>((string?)Scalar("SELECT tags FROM personal WHERE resource=$p0",tx,id)??"[]")!;
                if(tags.Contains(tag!))continue;
                tags.Add(tag!);
                var now=DateTimeOffset.UtcNow.ToString("O");
                Exec("""
                    INSERT INTO personal SELECT id,coalesce((SELECT title FROM provenance WHERE resource=$p0 ORDER BY lastSeen DESC,source LIMIT 1),url),'',$p1,NULL,$p2,$p2 FROM resource WHERE id=$p0
                    ON CONFLICT(resource) DO UPDATE SET tags=excluded.tags,modified=excluded.modified
                    """,tx,id,JsonSerializer.Serialize(tags),now);
                continue;
            }
            Require(operation is "attach" or "move" or "unlink","Commande inconnue.");
            if(operation!="attach"){
                Require(Scalar("SELECT 1 FROM association WHERE folder=$p0 AND resource=$p1",tx,from,id)!=null,"Choisissez l’association dans son dossier de départ.");
                if(operation=="move" && from==dest)continue;
                Exec("DELETE FROM association WHERE folder=$p0 AND resource=$p1",tx,from,id);
            }
            if(operation!="unlink"){
                Require(dest!=null,"Choisissez un dossier personnel.");
                Exec("""
                    INSERT INTO association SELECT $p0,$p1,coalesce(max(position)+1,0) FROM association WHERE folder=$p0
                    ON CONFLICT(folder,resource) DO NOTHING
                    """,tx,dest,id);
            }
        }
        tx.Commit();
    }
}
