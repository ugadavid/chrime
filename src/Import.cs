using AngleSharp.Dom;
using AngleSharp.Html.Parser;
using System.IO;
using System.Security.Cryptography;

namespace Chrime;

internal record Entry(int Id, int? Parent, string Title, string? Url, long? Added, long? Modified);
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
        var result = new Preview(hash, [], []);
        result.Scan(root, null, 0);
        return result;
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
                    Entries.Add(new(id, parent, title, href, Date("add_date"), Date("last_modified")));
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

    private static bool Allowed(string? url) =>
        url != null && url == url.Trim() && !url.Any(char.IsControl) && !url.Contains('\\') &&
        Uri.TryCreate(url, UriKind.Absolute, out var uri) && uri.Scheme is "http" or "https" &&
        uri.Host.Length > 0 && uri.UserInfo.Length == 0 &&
        !url.Split("://", 2).Last().Split('/', '?', '#')[0].Contains('@');
}
