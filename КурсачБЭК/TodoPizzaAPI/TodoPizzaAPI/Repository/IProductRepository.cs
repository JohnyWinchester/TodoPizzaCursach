using TodoPizzaAPI.Models;

namespace TodoPizzaAPI.Repository.Products;

/// <summary>
/// Репозиторий для работы с товарами (пицца/напитки)
/// </summary>
public interface IProductRepository : IReadOnlyRepository<Product>, IRepository<Product>
{
    /// <summary>
    /// Получить активные товары с пагинацией, сортировкой и поиском (требование №8)
    /// </summary>
    Task<List<Product>> GetActivePaginatedAsync(
        int skip,
        int take,
        string sortBy = "id",
        string order = "asc",
        string? searchQuery = null,
        CancellationToken ct = default);

    /// <summary>
    /// Получить общее количество активных товаров
    /// </summary>
    Task<int> GetActiveCountAsync(string? searchQuery = null, CancellationToken ct = default);

    /// <summary>
    /// Получить товар по ID, если он активен
    /// </summary>
    Task<Product?> GetActiveAsync(long id, CancellationToken ct = default);
}