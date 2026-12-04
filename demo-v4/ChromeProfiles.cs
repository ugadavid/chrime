using System.Diagnostics;
using System.IO;
using System.Text.Json;

namespace Chrime;

internal sealed class ChromeProfiles(string root, bool isolated)
{
    public Dictionary<string,string> Read()
    {
        var result = new Dictionary<string,string>(StringComparer.Ordinal);
        var file = Path.Combine(root, "Local State");
        if (!File.Exists(file)) return result;
        using var stream = new FileStream(file, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete);
        using var document = JsonDocument.Parse(stream);
        if (!document.RootElement.TryGetProperty("profile", out var profile) ||
            !profile.TryGetProperty("info_cache", out var cache)) return result;
        foreach (var entry in cache.EnumerateObject())
        {
            var id = entry.Name;
            if (id.Length == 0 || id is "." or ".." || id.EndsWith('.') || id.EndsWith(' ') ||
                id.IndexOfAny(Path.GetInvalidFileNameChars()) >= 0) continue;
            var folder = new DirectoryInfo(Path.Combine(root, id));
            if (!folder.Exists || folder.Attributes.HasFlag(FileAttributes.ReparsePoint) ||
                !File.Exists(Path.Combine(folder.FullName, "Preferences"))) continue;
            var name = entry.Value.TryGetProperty("name", out var label) ? label.GetString() : null;
            result.Add(id, $"{name ?? id} ({id})");
        }
        return result;
    }

    public void Launch(string id, string url)
    {
        if (!Uri.TryCreate(url, UriKind.Absolute, out var uri) || uri.Scheme is not ("https" or "http") ||
            string.IsNullOrEmpty(uri.Host) || url.Any(char.IsControl) ||
            !(url.StartsWith("https://", StringComparison.OrdinalIgnoreCase) || url.StartsWith("http://", StringComparison.OrdinalIgnoreCase)))
            throw new InvalidDataException("Adresse HTTP(S) invalide.");
        var executable = new[]{Environment.SpecialFolder.ProgramFiles, Environment.SpecialFolder.ProgramFilesX86,
            Environment.SpecialFolder.LocalApplicationData}.Select(location => Path.Combine(
                Environment.GetFolderPath(location),"Google","Chrome","Application","chrome.exe")).FirstOrDefault(File.Exists)
            ?? throw new FileNotFoundException("Google Chrome est introuvable.");
        var start = new ProcessStartInfo(executable) { UseShellExecute = false };
        if (isolated) start.ArgumentList.Add("--user-data-dir=" + root);
        start.ArgumentList.Add("--profile-directory=" + id);
        start.ArgumentList.Add(url);
        if (!Read().ContainsKey(id)) throw new InvalidDataException("Profil disparu. Choisissez à nouveau.");
        using var process = Process.Start(start) ?? throw new IOException("Chrome n’a pas accepté le lancement.");
    }
}
