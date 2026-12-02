namespace NxtRadius.Web.Infrastructure;

/// <summary>
/// Loads KEY=VALUE lines from a local ".env" file into environment variables (development convenience).
/// Existing environment variables always win. The file is git-ignored and never published.
/// Use ASP.NET Core names, e.g. Smtp__Password=xxxx
/// </summary>
public static class DotEnv
{
    public static void Load(string path)
    {
        if (!File.Exists(path)) return;
        foreach (var raw in File.ReadAllLines(path))
        {
            var line = raw.Trim();
            if (line.Length == 0 || line.StartsWith('#')) continue;
            var i = line.IndexOf('=');
            if (i <= 0) continue;
            var key = line[..i].Trim();
            var value = line[(i + 1)..].Trim().Trim('"');
            if (Environment.GetEnvironmentVariable(key) is null) Environment.SetEnvironmentVariable(key, value);
        }
    }
}
