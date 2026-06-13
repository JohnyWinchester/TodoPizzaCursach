using Microsoft.EntityFrameworkCore;
using System.Linq.Expressions;
using TodoPizzaAPI.Models;

namespace TodoPizzaAPI.Repository.Orders;

public class OrderRepository : Repository<Order, AppDbContext>, IOrderRepository
{
    public OrderRepository(AppDbContext context) : base(context) { }

    public async Task<Order> CreateOrderWithItemsAsync(
        Order order,
        IEnumerable<OrderItem> items,
        CancellationToken ct = default)
    {
        await using var transaction = await _context.Database.BeginTransactionAsync(ct);

        try
        {
            var addedOrder = (await _context.Set<Order>().AddAsync(order, ct)).Entity;

            foreach (var item in items)
            {
                item.OrderId = addedOrder.ID;
                await _context.Set<OrderItem>().AddAsync(item, ct);
            }

            await _context.SaveChangesAsync(ct);
            await transaction.CommitAsync(ct);

            return addedOrder;
        }
        catch
        {
            await transaction.RollbackAsync(ct);
            throw;
        }
    }

    public Task<Order?> GetWithItemsAsync(long id, CancellationToken ct = default) =>
        GetAsync(
            o => o.ID == id,
            ct,
            o => o.Items
        );

    public Task<List<Order>> GetByPhoneAsync(
        string phone,
        int take = 10,
        CancellationToken ct = default)
    {
        var includes = new Expression<Func<Order, object?>>[]
        {
            o => o.Items
        };

        return GetAllAsync(
            o => o.Phone == phone,
            0,
            take,
            ct,
            includes
        );
    }
}