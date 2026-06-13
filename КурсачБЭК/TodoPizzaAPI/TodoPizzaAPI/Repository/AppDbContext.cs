using Microsoft.EntityFrameworkCore;
using TodoPizzaAPI.Models;

namespace TodoPizzaAPI.Repository;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Product> Products { get; set; }
    public DbSet<Order> Orders { get; set; }
    public DbSet<OrderItem> OrderItems { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Product>().HasKey(p => p.ID);
        modelBuilder.Entity<Order>().HasKey(o => o.ID);
        modelBuilder.Entity<OrderItem>().HasKey(oi => oi.ID);

        // Product конфигурация
        modelBuilder.Entity<Product>(e =>
        {
            e.Property(p => p.Name).HasMaxLength(100).IsRequired();
            e.Property(p => p.Description).HasMaxLength(500);
            e.Property(p => p.Price).HasColumnType("decimal(18,2)");
            e.Property(p => p.ImageUrl).HasMaxLength(255);
            e.Property(p => p.Category).HasConversion<string>();
            e.HasIndex(p => p.Name);
        });

        // Order конфигурация
        modelBuilder.Entity<Order>(e =>
        {
            e.Property(o => o.CustomerName).HasMaxLength(100).IsRequired();
            e.Property(o => o.Phone).HasMaxLength(20).IsRequired();
            e.Property(o => o.Address).HasMaxLength(300).IsRequired();
            e.Property(o => o.TotalPrice).HasColumnType("decimal(18,2)");
            e.Property(o => o.Status).HasConversion<string>();
            e.HasIndex(o => o.CreatedAt);
        });

        // OrderItem конфигурация
        modelBuilder.Entity<OrderItem>(e =>
        {
            e.HasOne(oi => oi.Order)
             .WithMany(o => o.Items)
             .HasForeignKey(oi => oi.OrderId)
             .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(oi => oi.Product)
             .WithMany()
             .HasForeignKey(oi => oi.ProductId)
             .OnDelete(DeleteBehavior.Restrict);

            e.Property(oi => oi.PriceAtOrder).HasColumnType("decimal(18,2)");
        });
    }
}
