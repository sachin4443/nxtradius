using Microsoft.AspNetCore.StaticFiles;
using Microsoft.Net.Http.Headers;

namespace NxtRadius.Web.Infrastructure;

/// <summary>
/// Serves the prerendered React site from wwwroot:
///  /products/nxt-radius  -> wwwroot/products/nxt-radius/index.html
///  unknown page          -> wwwroot/404.html with status 404
/// Fingerprinted assets are cached for a year, media for a week, HTML is revalidated.
/// </summary>
public static class StaticSite
{
    public static void UseStaticSite(this WebApplication app)
    {
        var root = app.Environment.WebRootPath ?? Path.Combine(app.Environment.ContentRootPath, "wwwroot");
        var types = new FileExtensionContentTypeProvider();
        types.Mappings[".webmanifest"] = "application/manifest+json";
        types.Mappings[".webp"] = "image/webp";
        types.Mappings[".webm"] = "video/webm";

        app.UseStaticFiles(new StaticFileOptions
        {
            ContentTypeProvider = types,
            OnPrepareResponse = ctx =>
            {
                var p = ctx.Context.Request.Path.Value ?? "";
                var h = ctx.Context.Response.Headers;
                if (p.StartsWith("/assets/")) h[HeaderNames.CacheControl] = "public, max-age=31536000, immutable";
                else if (p.EndsWith(".html")) h[HeaderNames.CacheControl] = "no-cache";
                else h[HeaderNames.CacheControl] = "public, max-age=604800";
            },
        });

        app.MapFallback(async ctx =>
        {
            var path = (ctx.Request.Path.Value ?? "/").TrimEnd('/');
            if (path.StartsWith("/api", StringComparison.OrdinalIgnoreCase))
            {
                ctx.Response.StatusCode = 404;
                await ctx.Response.WriteAsJsonAsync(new { message = "Not found" });
                return;
            }
            string? file = null;
            if (!path.Contains("..") && !Path.HasExtension(path))
            {
                var candidate = Path.GetFullPath(Path.Combine(root, path.TrimStart('/'), "index.html"));
                if (candidate.StartsWith(Path.GetFullPath(root), StringComparison.Ordinal) && File.Exists(candidate)) file = candidate;
            }
            if (file is null)
            {
                ctx.Response.StatusCode = 404;
                file = Path.Combine(root, "404.html");
                if (!File.Exists(file)) file = Path.Combine(root, "index.html");
                if (!File.Exists(file)) { await ctx.Response.WriteAsync("Not found"); return; }
            }
            ctx.Response.ContentType = "text/html; charset=utf-8";
            ctx.Response.Headers[HeaderNames.CacheControl] = "no-cache";
            await ctx.Response.SendFileAsync(file);
        });
    }
}
