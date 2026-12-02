using Microsoft.EntityFrameworkCore;
using NxtRadius.Web.Admin;

namespace NxtRadius.Web.Data;

public sealed class DatabaseStatus
{
    public bool Available { get; set; }
    public string? Error { get; set; }
}

/// <summary>On start-up: creates the database if missing, applies migrations and seeds the admin user and default settings.</summary>
public static class DatabaseInitializer
{
    public static async Task InitializeAsync(IServiceProvider services, IConfiguration config, ILogger log)
    {
        var status = services.GetRequiredService<DatabaseStatus>();
        for (var attempt = 1; attempt <= 3; attempt++)
        {
            try
            {
                using var scope = services.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
                await db.Database.MigrateAsync(); // creates the database when it does not exist
                if (!await db.AdminUsers.AnyAsync())
                {
                    var user = config["Admin:Username"]; var pass = config["Admin:Password"];
                    if (!string.IsNullOrWhiteSpace(user) && !string.IsNullOrWhiteSpace(pass))
                    {
                        db.AdminUsers.Add(new AdminUser { Username = user.Trim().ToLowerInvariant(), PasswordHash = PasswordHasher.Hash(pass), CreatedAt = DateTimeOffset.UtcNow });
                        log.LogInformation("Seeded admin user {User}", user);
                    }
                }
                if (!await db.SiteSettings.AnyAsync())
                    db.SiteSettings.Add(new SiteSettingsRow { Id = 1, Data = System.Text.Json.JsonSerializer.Serialize(new SiteSettings(), SiteSettings.Json), UpdatedAt = DateTimeOffset.UtcNow });
                await db.SaveChangesAsync();
                // keep one year of visitor statistics
                await db.PageViews.Where(p => p.CreatedAt < DateTimeOffset.UtcNow.AddDays(-365)).ExecuteDeleteAsync();
                status.Available = true; status.Error = null;
                log.LogInformation("Database ready");
                return;
            }
            catch (Exception ex)
            {
                status.Available = false; status.Error = ex.Message;
                log.LogError(ex, "Database initialisation failed (attempt {Attempt}/3). The website keeps running; admin panel and enquiry storage need the database.", attempt);
                if (attempt < 3) await Task.Delay(TimeSpan.FromSeconds(3 * attempt));
            }
        }
    }
}
