using TodoPizzaAPI.Models;

namespace TodoPizzaAPI.Repository.Orders;

/// <summary>
/// Репозиторий для работы с заказами
/// </summary>
public interface IOrderRepository : IReadOnlyRepository<Order>, IRepository<Order>
{
    /// <summary>
    /// Создать заказ с позициями
    /// </summary>
    Task<Order> CreateOrderWithItemsAsync(
        Order order,
        IEnumerable<OrderItem> items,
        CancellationToken ct = default);

    /// <summary>
    /// Получить заказ с позициями по ID
    /// </summary>
    Task<Order?> GetWithItemsAsync(long id, CancellationToken ct = default);

    /// <summary>
    /// Получить заказы пользователя по телефону
    /// </summary>
    Task<List<Order>> GetByPhoneAsync(
        string phone,
        int take = 10,
        CancellationToken ct = default);
}