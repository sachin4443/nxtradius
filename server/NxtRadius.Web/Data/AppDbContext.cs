using Microsoft.EntityFrameworkCore;

namespace NxtRadius.Web.Data;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<EnquiryRecord> Enquiries => Set<EnquiryRecord>();
    public DbSet<AdminUser> AdminUsers => Set<AdminUser>();
    public DbSet<SiteSettingsRow> SiteSettings => Set<SiteSettingsRow>();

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
        b.Entity<SiteSettingsRow>(e =>
        {
            e.ToTable("site_settings");
            e.Property(x => x.Id).ValueGeneratedNever();
            e.Property(x => x.Data).HasColumnType("jsonb");
        });
    }
}
