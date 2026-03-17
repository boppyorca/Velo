using Microsoft.EntityFrameworkCore;

namespace VeloApiDotnet.Data;

public class VeloDbContext : DbContext
{
    public VeloDbContext(DbContextOptions<VeloDbContext> options) : base(options)
    {
    }

    public DbSet<Models.User> Users { get; set; }
    public DbSet<Models.Portfolio> Portfolios { get; set; }
    public DbSet<Models.Holding> Holdings { get; set; }
    public DbSet<Models.Alert> Alerts { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // User configuration
        modelBuilder.Entity<Models.User>(entity =>
        {
            entity.HasIndex(e => e.Email).IsUnique();
            entity.HasIndex(e => new { e.Provider, e.ProviderId });
        });

        // Portfolio configuration
        modelBuilder.Entity<Models.Portfolio>(entity =>
        {
            entity.HasOne(p => p.User)
                .WithMany(u => u.Portfolios)
                .HasForeignKey(p => p.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Holding configuration
        modelBuilder.Entity<Models.Holding>(entity =>
        {
            entity.HasOne(h => h.Portfolio)
                .WithMany(p => p.Holdings)
                .HasForeignKey(h => h.PortfolioId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Alert configuration
        modelBuilder.Entity<Models.Alert>(entity =>
        {
            entity.HasOne(a => a.User)
                .WithMany(u => u.Alerts)
                .HasForeignKey(a => a.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(a => a.UserId);
            entity.HasIndex(a => new { a.Ticker, a.Enabled });
        });
    }
}
