using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.EntityFrameworkCore;
using NxtRadius.Web.Data;

namespace NxtRadius.Web.Admin;

public sealed record LoginRequest(string? Username, string? Password);
public sealed record PasswordRequest(string? Current, string? Next);
public sealed record EnquiryUpdate(string? Status, string? AdminNote);

public static class AdminEndpoints
{
    public static readonly string[] Statuses = ["New", "Contacted", "Qualified", "Closed", "Spam"];

    public static void MapAdminApi(this WebApplication app)
    {
        app.MapGet("/api/site-settings", async (SettingsService s) => Results.Ok(SettingsService.Public(await s.GetAsync())));

        var g = app.MapGroup("/api/admin");
        g.AddEndpointFilter(async (ctx, next) =>
        {
            var db = ctx.HttpContext.RequestServices.GetRequiredService<DatabaseStatus>();
            return db.Available ? await next(ctx) : Results.Json(new { message = "Database is not available. Check the connection string and that PostgreSQL is running." }, statusCode: 503);
        });

        g.MapPost("/login", async (LoginRequest req, HttpContext http, AppDbContext db) =>
        {
            var name = (req.Username ?? "").Trim().ToLowerInvariant();
            var user = await db.AdminUsers.FirstOrDefaultAsync(u => u.Username == name)
                       ?? (name.Contains('@') && !name[name.IndexOf('@')..].Contains('.') ? await db.AdminUsers.FirstOrDefaultAsync(u => u.Username == name + ".com") : null);
            if (user is null || !PasswordHasher.Verify(req.Password ?? "", user.PasswordHash))
            {
                await Task.Delay(400);
                return Results.Json(new { message = "Wrong username or password." }, statusCode: 401);
            }
            user.LastLoginAt = DateTimeOffset.UtcNow;
            await db.SaveChangesAsync();
            var id = new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()), new Claim(ClaimTypes.Name, user.Username)], CookieAuthenticationDefaults.AuthenticationScheme);
            await http.SignInAsync(CookieAuthenticationDefaults.AuthenticationScheme, new ClaimsPrincipal(id));
            return Results.Ok(new { username = user.Username });
        }).RequireRateLimiting("login");

        g.MapPost("/logout", async (HttpContext http) => { await http.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme); return Results.Ok(); });

        var a = g.MapGroup("").RequireAuthorization();
        a.MapGet("/me", (ClaimsPrincipal u) => Results.Ok(new { username = u.Identity!.Name }));

        a.MapPost("/password", async (PasswordRequest req, ClaimsPrincipal u, AppDbContext db) =>
        {
            var user = await db.AdminUsers.FirstAsync(x => x.Username == u.Identity!.Name);
            if (!PasswordHasher.Verify(req.Current ?? "", user.PasswordHash)) return Results.Json(new { message = "Current password is wrong." }, statusCode: 400);
            var n = req.Next ?? "";
            if (n.Length < 8 || !n.Any(char.IsLetter) || !n.Any(char.IsDigit)) return Results.Json(new { message = "New password needs at least 8 characters with letters and numbers." }, statusCode: 400);
            user.PasswordHash = PasswordHasher.Hash(n);
            await db.SaveChangesAsync();
            return Results.Ok(new { message = "Password changed." });
        });

        a.MapGet("/stats", async (AppDbContext db) =>
        {
            var now = DateTimeOffset.UtcNow;
            // PostgreSQL timestamptz accepts only UTC offsets – never use DateTime/local dates here.
            var todayUtc = new DateTimeOffset(now.UtcDateTime.Date, TimeSpan.Zero);
            var from14 = todayUtc.AddDays(-13);
            var from7 = now.AddDays(-7);
            var q = db.Enquiries.Where(e => e.Status != "Spam");
            return Results.Ok(new
            {
                total = await q.CountAsync(),
                newCount = await q.CountAsync(e => e.Status == "New"),
                today = await q.CountAsync(e => e.CreatedAt >= todayUtc),
                last7Days = await q.CountAsync(e => e.CreatedAt >= from7),
                byType = await q.GroupBy(e => e.EnquiryType).Select(x => new { name = x.Key, count = x.Count() }).OrderByDescending(x => x.count).ToListAsync(),
                byProduct = await q.GroupBy(e => e.ProductName).Select(x => new { name = x.Key, count = x.Count() }).OrderByDescending(x => x.count).Take(8).ToListAsync(),
                daily = (await q.Where(e => e.CreatedAt >= from14).Select(e => e.CreatedAt).ToListAsync())
                        .GroupBy(d => d.UtcDateTime.Date).Select(x => new { date = x.Key.ToString("yyyy-MM-dd"), count = x.Count() }).OrderBy(x => x.date),
                recent = await db.Enquiries.OrderByDescending(e => e.CreatedAt).Take(6)
                        .Select(e => new { e.Id, e.CreatedAt, e.Name, e.Company, e.ProductName, e.EnquiryType, e.Status }).ToListAsync(),
            });
        });

        a.MapGet("/enquiries", async (AppDbContext db, string? status, string? q, string? type, int page = 1, int pageSize = 20) =>
        {
            pageSize = Math.Clamp(pageSize, 5, 100); page = Math.Max(1, page);
            var query = Filter(db, status, q, type);
            var total = await query.CountAsync();
            var items = await query.OrderByDescending(e => e.CreatedAt).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();
            return Results.Ok(new { items, total, page, pageSize });
        });

        a.MapGet("/enquiries/{id:long}", async (long id, AppDbContext db) =>
            await db.Enquiries.FindAsync(id) is { } e ? Results.Ok(e) : Results.NotFound());

        a.MapPatch("/enquiries/{id:long}", async (long id, EnquiryUpdate req, AppDbContext db) =>
        {
            if (await db.Enquiries.FindAsync(id) is not { } e) return Results.NotFound();
            if (req.Status is not null)
            {
                if (!Statuses.Contains(req.Status)) return Results.BadRequest(new { message = "Invalid status." });
                e.Status = req.Status;
            }
            if (req.AdminNote is not null) e.AdminNote = req.AdminNote.Length > 2000 ? req.AdminNote[..2000] : req.AdminNote;
            e.UpdatedAt = DateTimeOffset.UtcNow;
            await db.SaveChangesAsync();
            return Results.Ok(e);
        });

        a.MapDelete("/enquiries/{id:long}", async (long id, AppDbContext db) =>
        {
            if (await db.Enquiries.FindAsync(id) is not { } e) return Results.NotFound();
            db.Enquiries.Remove(e); await db.SaveChangesAsync();
            return Results.NoContent();
        });

        a.MapGet("/enquiries/export.csv", async (AppDbContext db, string? status, string? q, string? type) =>
        {
            var rows = await Filter(db, status, q, type).OrderByDescending(e => e.CreatedAt).ToListAsync();
            static string C(string? v) { v ??= ""; if (v.Length > 0 && "=+-@\t\r".Contains(v[0])) v = "'" + v; return "\"" + v.Replace("\"", "\"\"") + "\""; }
            var sb = new StringBuilder("Id,Date (UTC),Status,Type,Product,Name,Company,Email,Mobile,Message,Note,Page\r\n");
            foreach (var e in rows)
                sb.Append(string.Join(",", e.Id, C(e.CreatedAt.UtcDateTime.ToString("yyyy-MM-dd HH:mm")), C(e.Status), C(e.EnquiryType), C(e.ProductName), C(e.Name), C(e.Company), C(e.Email), C(e.Mobile), C(e.Message), C(e.AdminNote), C(e.Page))).Append("\r\n");
            return Results.File(Encoding.UTF8.GetPreamble().Concat(Encoding.UTF8.GetBytes(sb.ToString())).ToArray(), "text/csv", $"enquiries-{DateTime.UtcNow:yyyyMMdd}.csv");
        });

        a.MapGet("/settings", async (SettingsService s) => Results.Ok(await s.GetAsync()));
        a.MapPut("/settings", async (SiteSettings body, SettingsService s) => Results.Ok(await s.SaveAsync(body)));
        a.MapPost("/settings/reset", async (SettingsService s) => Results.Ok(await s.SaveAsync(new SiteSettings())));
    }

    private static IQueryable<EnquiryRecord> Filter(AppDbContext db, string? status, string? q, string? type = null)
    {
        var query = db.Enquiries.AsQueryable();
        if (!string.IsNullOrWhiteSpace(type) && type != "All") query = query.Where(e => e.EnquiryType == type);
        if (!string.IsNullOrWhiteSpace(status) && status != "All") query = query.Where(e => e.Status == status);
        if (!string.IsNullOrWhiteSpace(q))
        {
            var t = "%" + q.Trim().Replace("\\", "\\\\").Replace("%", "\\%").Replace("_", "\\_") + "%";
            query = query.Where(e => EF.Functions.ILike(e.Name, t) || EF.Functions.ILike(e.Company, t) || EF.Functions.ILike(e.Email, t)
                                     || EF.Functions.ILike(e.Mobile, t) || EF.Functions.ILike(e.ProductName, t) || EF.Functions.ILike(e.Message, t));
        }
        return query;
    }
}
