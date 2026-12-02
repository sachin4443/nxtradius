using Microsoft.AspNetCore.DataProtection.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace NxtRadius.Web.Data;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options), IDataProtectionKeyContext
{
    public DbSet<EnquiryRecord> Enquiries => Set<EnquiryRecord>();
    public DbSet<AdminUser> AdminUsers => Set<AdminUser>();
    public DbSet<SiteSettingsRow> SiteSettings => Set<SiteSettingsRow>();
    public DbSet<IntegrationSettings> Integrations => Set<IntegrationSettings>();
    public DbSet<Job> Jobs => Set<Job>();
    public DbSet<JobSubscriber> JobSubscribers => Set<JobSubscriber>();
    public DbSet<JobApplication> JobApplications => Set<JobApplication>();
    public DbSet<PageView> PageViews => Set<PageView>();
    /// <summary>ASP.NET Data Protection keys (login cookies, encrypted secrets) – survive redeploys.</summary>
    public DbSet<DataProtectionKey> DataProtectionKeys { get; set; } = null!;

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<EnquiryRecord>(e =>
        {
            e.ToTable("enquiries");
            e.Property(x => x.Name).HasMaxLength(100);
            e.Property(x => x.Company).HasMaxLength(150);
            e.Property(x => x.Email).HasMaxLength(200);
            e.Property(x => x.Mobile).HasMaxLength(20);
            e.Property(x => x.Product).HasMaxLength(60);
            e.Property(x => x.ProductName).HasMaxLength(100);
            e.Property(x => x.EnquiryType).HasMaxLength(40);
            e.Property(x => x.Message).HasMaxLength(4000);
            e.Property(x => x.Page).HasMaxLength(200);
            e.Property(x => x.IpAddress).HasMaxLength(64);
            e.Property(x => x.Status).HasMaxLength(20);
            e.Property(x => x.AdminNote).HasMaxLength(2000);
            e.HasIndex(x => x.CreatedAt);
            e.HasIndex(x => x.Status);
        });
        b.Entity<AdminUser>(e =>
        {
            e.ToTable("admin_users");
            e.Property(x => x.Username).HasMaxLength(200);
            e.HasIndex(x => x.Username).IsUnique();
        });
        b.Entity<IntegrationSettings>(e => { e.ToTable("integration_settings"); e.Property(x => x.Id).ValueGeneratedNever(); });
        b.Entity<Job>(e =>
        {
            e.ToTable("jobs");
            e.HasIndex(x => x.Slug).IsUnique();
            e.Property(x => x.Slug).HasMaxLength(120);
            e.Property(x => x.Title).HasMaxLength(150);
            e.Property(x => x.Description).HasMaxLength(8000);
        });
        b.Entity<JobSubscriber>(e => { e.ToTable("job_subscribers"); e.HasIndex(x => x.Email).IsUnique(); e.HasIndex(x => x.Token).IsUnique(); e.Property(x => x.Email).HasMaxLength(200); });
        b.Entity<JobApplication>(e => { e.ToTable("job_applications"); e.HasIndex(x => x.CreatedAt); e.Property(x => x.Message).HasMaxLength(4000); });
        b.Entity<PageView>(e =>
        {
            e.ToTable("page_views");
            e.HasIndex(x => x.CreatedAt);
            e.Property(x => x.Path).HasMaxLength(300);
            e.Property(x => x.Referrer).HasMaxLength(300);
            e.Property(x => x.UserAgent).HasMaxLength(400);
            e.Property(x => x.Ip).HasMaxLength(64);
            e.Property(x => x.VisitorId).HasMaxLength(40);
        });
        b.Entity<SiteSettingsRow>(e =>
        {
            e.ToTable("site_settings");
            e.Property(x => x.Id).ValueGeneratedNever();
            e.Property(x => x.Data).HasColumnType("jsonb");
        });
    }
}
