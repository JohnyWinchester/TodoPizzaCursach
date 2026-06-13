using Microsoft.EntityFrameworkCore;
using TodoPizzaAPI.Models;

namespace TodoPizzaAPI.Repository.Products;

public class ProductRepository : Repository<Product, AppDbContext>, IProductRepository
{
    public ProductRepository(AppDbContext context) : base(context) { }

    public async Task<List<Product>> GetActivePaginatedAsync(
        int skip,
        int take,
        string sortBy = "id",
        string order = "asc",
        string? searchQuery = null,
        CancellationToken ct = default)
    {
        var query = _context.Set<Product>()
            .Where(p => p.IsActive)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(searchQuery))
            query = query.Where(p =>
                p.Name.Contains(searchQuery) || p.Description.Contains(searchQuery));

        query = (sortBy.ToLowerInvariant(), order.ToLowerInvariant()) switch
        {
            ("name", "asc") => query.OrderBy(p => p.Name),
            ("name", "desc") => query.OrderByDescending(p => p.Name),
            ("price", "asc") => query.OrderBy(p => p.Price),
            ("price", "desc") => query.OrderByDescending(p => p.Price),
            ("category", "asc") => query.OrderBy(p => p.Category).ThenBy(p => p.Name),
            ("category", "desc") => query.OrderByDescending(p => p.Category).ThenBy(p => p.Name),
            _ => query.OrderBy(p => p.ID)
        };

        return await query
            .Skip(skip)
            .Take(take)
            .ToListAsync(ct);
    }

    public async Task<int> GetActiveCountAsync(string? searchQuery = null, CancellationToken ct = default)
    {
        var query = _context.Set<Product>()
            .Where(p => p.IsActive)
            .AsNoTracking();

        if (!string.IsNullOrWhiteSpace(searchQuery))
            query = query.Where(p =>
                p.Name.Contains(searchQuery) || p.Description.Contains(searchQuery));

        return await query.CountAsync(ct);
    }

    public Task<Product?> GetActiveAsync(long id, CancellationToken ct = default) =>
        GetAsync(p => p.ID == id && p.IsActive, ct);

}