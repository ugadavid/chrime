using AngleSharp.Dom;
using AngleSharp.Html;
using AngleSharp.Text;
using AngleSharp.Html.Parser;
using System.IO;
using System.Security.Cryptography;

namespace Chrime;

internal record Entry(int Id, int? Parent, string Title, string? Url, long? Added, long? Modified, [property:System.Text.Json.Serialization.JsonIgnore] byte[]? Icon=null);
internal record Preview(string Hash, List<Entry> Entries, List<string> Warnings)
{
    internal static Preview Read(string file)
    {
        using var stream = File.OpenRead(file);
        if (stream.Length > 4 * 1024 * 1024) throw new InvalidDataException("Le fichier dépasse 4 Mio.");
        var hash = Convert.ToHexString(SHA256.HashData(stream));
        stream.Position = 0;
        // Parseur seul, sans chargeur réseau ni moteur de script.
        var doc = new HtmlParser().ParseDocument(stream);
        if (!string.Equals(doc.Doctype?.Name, "NETSCAPE-Bookmark-file-1", StringComparison.OrdinalIgnoreCase))
            throw new InvalidDataException("Ce HTML n’est pas un export de favoris Netscape/Chrome.");
        var root = doc.QuerySelector("dl") ?? throw new InvalidDataException("Aucune liste Netscape (DL).");
        stream.Position = 0;
        VerifyStructure(stream);
        foreach (var container in root.QuerySelectorAll("dl,dt,p").Prepend(root))
        {
            if (container.ChildNodes.OfType<IText>().Any(t=>!string.IsNullOrWhiteSpace(t.Data)) ||
                container.Children.Any(e=>e.LocalName is not ("dt" or "dd" or "p" or "h3" or "a" or "dl" or "hr" or "script")))
                throw new InvalidDataException("Contenu inattendu dans la liste de favoris.");
        }
        var result = new Preview(hash, [], []);
        result.Scan(root, null, 0);
        return result;
    }

    // The HTML tree builder repairs truncated lists. Check the export boundaries before accepting that tree.
    private static void VerifyStructure(Stream stream)
    {
        using var reader = new StreamReader(stream, System.Text.Encoding.UTF8, true, leaveOpen: true);
        using var tokenizer = new HtmlTokenizer(new TextSource(reader.ReadToEnd()), HtmlEntityProvider.ResolverExtended);
        int depth = 0, roots = 0;
        string? entry = null;
        bool waitingForEntry = false;
        void Invalid() => throw new InvalidDataException("Export de favoris incomplet ou structure de liste invalide.");
        while (true)
        {
            var token = tokenizer.Get();
            if (token.Type == HtmlTokenType.EndOfFile) break;
            bool start = token.Type == HtmlTokenType.StartTag;
            if (!start && token.Type != HtmlTokenType.EndTag) continue;
            if (token.Name == "dl")
            {
                if (entry != null || waitingForEntry) Invalid();
                if (start) { if (depth++ == 0) roots++; }
                else if (--depth < 0) Invalid();
                if(depth > 65) Invalid();
            }
            else if (depth > 0 && token.Name == "dt" && start)
            {
                if(waitingForEntry || entry != null) Invalid();
                waitingForEntry = true;
            }
            else if (depth > 0 && token.Name is "a" or "h3")
            {
                if (start)
                {
                    if (!waitingForEntry || entry != null) Invalid();
                    entry = token.Name;
                    waitingForEntry = false;
                }
                else { if (entry != token.Name) Invalid(); entry = null; }
            }
            else if(depth > 0 && token.Name == "dd" && waitingForEntry) Invalid();
        }
        if (roots != 1 || depth != 0 || entry != null || waitingForEntry) Invalid();
    }

    readonly Dictionary<string,byte[]?> icons=new(StringComparer.Ordinal);
    byte[]? Icon(string? value){
        if(value==null || value.Length>87410)return null;
        if(icons.TryGetValue(value,out var existing))return existing;
        if(icons.Count>=1024)return null;
        return icons[value]=SiteIcon.Embedded(value);
    }

    private void Scan(IElement list, int? parent, int level)
    {
        if (level > 64) throw new InvalidDataException("Profondeur supérieure à 64 dossiers.");
        int? folder = null;
        var pending = new Stack<IElement>(list.Children.Reverse());
        while (pending.TryPop(out var element))
        {
            switch (element.LocalName)
            {
                case "dl":
                    Scan(element, folder ?? parent, level + 1);
                    folder = null;
                    break;
                case "h3":
                case "a":
                    var title = element.TextContent.Trim();
                    var href = element.GetAttribute("href");
                    if (title.Length > 4096 || href?.Length > 8192)
                        throw new InvalidDataException("Titre supérieur à 4096 caractères ou URL supérieure à 8192.");
                    folder = null;
                    if (element.LocalName == "a" && !Allowed(href))
                    {
                        Warnings.Add("Lien exclu : URL HTTP(S) absolue sans identifiants requise.");
                        break;
                    }
                    if (Entries.Count >= 20000) throw new InvalidDataException("Plus de 20 000 éléments.");
                    var id = Entries.Count + 1;
                    if (element.LocalName == "h3") { folder = id; href = null; }
                    Entries.Add(new(id, parent, title, href, Date("add_date"), Date("last_modified"),href==null?null:Icon(element.GetAttribute("icon"))));
                    break;
                case "dt":
                case "p":
                case "dd":
                    foreach (var child in element.Children.Reverse()) pending.Push(child);
                    break;
            }
            long? Date(string name)
            {
                var raw = element.GetAttribute(name);
                if (raw is null) return null;
                if (long.TryParse(raw, out var value) && value is >= -62135596800 and <= 253402300799) return value;
                Warnings.Add("Date ignorée : " + name);
                return null;
            }
        }
    }

    internal static bool Allowed(string? url) =>
        url != null && url == url.Trim() && !url.Any(char.IsControl) && !url.Contains('\\') &&
        Uri.TryCreate(url, UriKind.Absolute, out var uri) && uri.Scheme is "http" or "https" &&
        uri.Host.Length > 0 && uri.UserInfo.Length == 0 &&
        !url.Split("://", 2).Last().Split('/', '?', '#')[0].Contains('@');
}
