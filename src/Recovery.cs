using System.IO;
using System.Text.Json;
using Microsoft.Data.Sqlite;

namespace Chrime;

internal sealed partial class Library
{
    // History contains personal rows only. Imported resources keep their permanent identity.
    static readonly string[] Tables=["folder","personal","association","pin","bin","hidden","manual_icon","resource_chrome"];
    sealed record Snapshot(Dictionary<string,List<Dictionary<string,object?>>> Rows,Dictionary<long,string> Urls);
    sealed record Step(Snapshot Before,Snapshot After);
    readonly Stack<Step> back=new(), forward=new();
    long? version;
    Snapshot Capture()=>new(Tables.ToDictionary(t=>t,t=>Rows("SELECT * FROM "+t+" ORDER BY rowid")),
        Rows("SELECT r.id,r.url FROM resource r JOIN personal p ON p.resource=r.id").ToDictionary(r=>(long)r["id"]!,r=>(string)r["url"]!));
    void CheckVersion(){
        var current=(long)Scalar("PRAGMA data_version")!;
        if(version!=current){back.Clear();forward.Clear();version=current;}
    }
    public void Record(Action gesture){
        CheckVersion();
        var before=Capture();gesture();var after=Capture();
        if(JsonSerializer.Serialize(before)==JsonSerializer.Serialize(after))return;
        back.Push(new(before,after));forward.Clear();
    }
    void Replay(Snapshot target,Snapshot other){
        using var tx=db.BeginTransaction();
        Exec("PRAGMA defer_foreign_keys=ON",tx);
        foreach(var table in Tables.Reverse())Exec("DELETE FROM "+table,tx);
        foreach(var (id,url) in target.Urls){
            var existing=Scalar("SELECT url FROM resource WHERE id=$p0",tx,id);
            if(existing==null)Exec("INSERT INTO resource(id,url) VALUES($p0,$p1)",tx,id,url);
            else if(!Equals(existing,url)){
                if(Scalar("SELECT 1 FROM provenance WHERE resource=$p0 LIMIT 1",tx,id)!=null)
                    throw new InvalidDataException("Une source utilise désormais cette URL. Geste incompatible.");
                Exec("UPDATE resource SET url=$p0 WHERE id=$p1",tx,url,id);
            }
        }
        foreach(var table in Tables)foreach(var row in target.Rows[table]){
            var sql="INSERT INTO "+table+"("+string.Join(",",row.Keys)+") VALUES("+string.Join(",",row.Keys.Select((_,i)=>"$p"+i))+")";
            Exec(sql,tx,row.Values.ToArray());
        }
        foreach(var row in target.Rows["folder"])Exec("UPDATE folder SET position=$p0 WHERE id=$p1",tx,row["position"],row["id"]);
        foreach(var id in other.Urls.Keys.Except(target.Urls.Keys))
            Exec("DELETE FROM resource WHERE id=$p0 AND NOT EXISTS(SELECT 1 FROM provenance WHERE resource=$p0) AND NOT EXISTS(SELECT 1 FROM association WHERE resource=$p0) AND NOT EXISTS(SELECT 1 FROM hidden WHERE kind='r' AND id=$p0)",tx,id);
        tx.Commit();
    }
    public string Recovery(JsonElement data){
        var command=data.GetProperty("cmd").GetString();
        if(command is "undo" or "redo"){
            CheckVersion();var undo=command=="undo";var stack=undo?back:forward;
            if(!stack.TryPeek(out var step))return undo?"Rien à annuler.":"Rien à rétablir.";
            Replay(undo?step.Before:step.After,undo?step.After:step.Before);
            stack.Pop();(undo?forward:back).Push(step);return undo?"Geste annulé.":"Geste rétabli.";
        }
        var message="Modification enregistrée.";
        void Apply(){
            using var tx=db.BeginTransaction();
            if(command is "pin" or "trash"){
                var items=data.GetProperty("keys").EnumerateArray().Select(e=>e.GetString()!).Distinct().ToArray();
                if(items.Length==0)throw new InvalidDataException("Sélection vide.");
                long entry=0;
                if(command=="trash"){
                    Exec("INSERT INTO bin(name,at) VALUES($p0,$p1)",tx,items.Length+" élément(s) supprimé(s)",DateTimeOffset.UtcNow.ToString("O"));
                    entry=(long)Scalar("SELECT last_insert_rowid()",tx)!;
                }
                var names=new List<string>();
                foreach(var key in items){
                    var parts=key.Split(':');
                    if(parts.Length!=2 || parts[0] is not ("r" or "f") || !long.TryParse(parts[1],out var id))throw new InvalidDataException("Sélection invalide.");
                    var kind=parts[0];
                    if(Scalar("SELECT id FROM "+(kind=="r"?"resource":"folder")+" WHERE id=$p0",tx,id)==null)throw new InvalidDataException("Élément introuvable.");
                    if(command=="trash"){
                        var title=Scalar(kind=="f"?"SELECT name FROM folder WHERE id=$p0":"SELECT coalesce((SELECT name FROM personal WHERE resource=$p0),(SELECT title FROM provenance WHERE resource=$p0 ORDER BY lastSeen DESC,source LIMIT 1),url) FROM resource WHERE id=$p0",tx,id);
                        names.Add(title?.ToString()??key);
                    }
                    if(command=="pin"){
                        if(Scalar("SELECT 1 FROM hidden WHERE kind=$p0 AND id=$p1",tx,kind,id)!=null)throw new InvalidDataException("Élément en corbeille.");
                        if(Scalar("SELECT 1 FROM pin WHERE kind=$p0 AND id=$p1",tx,kind,id)==null)Exec("INSERT INTO pin VALUES($p0,$p1)",tx,kind,id);
                        else Exec("DELETE FROM pin WHERE kind=$p0 AND id=$p1",tx,kind,id);
                    }else if(kind=="r")Exec("INSERT INTO hidden VALUES('r',$p0,$p1)",tx,id,entry);
                    else Exec("""
                        WITH RECURSIVE branch(id) AS(SELECT $p0 UNION ALL SELECT f.id FROM folder f JOIN branch b ON f.parent=b.id)
                        INSERT OR IGNORE INTO hidden SELECT 'f',id,$p1 FROM branch
                        """,tx,id,entry);
                }
                if(command=="trash")Exec("UPDATE bin SET name=$p0 WHERE id=$p1",tx,string.Join(" · ",names),entry);
            }else{
                var entry=data.GetProperty("id").GetInt64();
                if(Scalar("SELECT id FROM bin WHERE id=$p0",tx,entry)==null)throw new InvalidDataException("Entrée de corbeille introuvable.");
                if(command=="recover"){
                    Exec("DELETE FROM association WHERE resource IN (SELECT id FROM hidden WHERE kind='r' AND entry=$p0) AND folder IN (SELECT id FROM hidden WHERE kind='f' AND entry<>$p0)",tx,entry);
                    Exec("UPDATE folder SET parent=NULL WHERE id IN (SELECT id FROM hidden WHERE kind='f' AND entry=$p0) AND parent IN (SELECT id FROM hidden WHERE kind='f' AND entry<>$p0)",tx,entry);
                    Exec("DELETE FROM hidden WHERE entry=$p0",tx,entry);
                    message="Restauration effectuée. Parent indisponible : racine ou À classer.";
                }else if(command=="purge"){
                    if(!data.GetProperty("confirmed").GetBoolean())throw new InvalidDataException("Confirmation requise.");
                    Exec("DELETE FROM pin WHERE EXISTS(SELECT 1 FROM hidden h WHERE h.kind=pin.kind AND h.id=pin.id AND h.entry=$p0)",tx,entry);
                    Exec("DELETE FROM association WHERE folder IN (SELECT id FROM hidden WHERE kind='f' AND entry=$p0) OR resource IN (SELECT id FROM hidden WHERE kind='r' AND entry=$p0)",tx,entry);
                    Exec("UPDATE folder SET parent=NULL WHERE parent IN (SELECT id FROM hidden WHERE kind='f' AND entry=$p0)",tx,entry);
                    Exec("DELETE FROM folder WHERE id IN (SELECT id FROM hidden WHERE kind='f' AND entry=$p0)",tx,entry);
                    Exec("DELETE FROM personal WHERE resource IN (SELECT id FROM hidden WHERE kind='r' AND entry=$p0)",tx,entry);
                    Exec("DELETE FROM hidden WHERE kind='f' AND entry=$p0",tx,entry);
                    Exec("UPDATE hidden SET entry=NULL WHERE entry=$p0",tx,entry);
                }else throw new InvalidDataException("Commande inconnue.");
                Exec("DELETE FROM bin WHERE id=$p0",tx,entry);
            }
            tx.Commit();
        }
        if(command=="purge"){Apply();back.Clear();forward.Clear();}else Record(Apply);
        return message;
    }
}
