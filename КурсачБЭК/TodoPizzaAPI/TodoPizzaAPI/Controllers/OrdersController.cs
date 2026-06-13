using Microsoft.AspNetCore.Mvc;
using TodoPizzaAPI.DTOs;
using TodoPizzaAPI.Models;
using TodoPizzaAPI.Repository.Orders;
using TodoPizzaAPI.Repository.Products;

namespace TodoPizzaAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly IOrderRepository _orderRepo;
    private readonly IProductRepository _productRepo;

    public OrdersController(IOrderRepository orderRepo, IProductRepository productRepo)
    {
        _orderRepo = orderRepo;
        _productRepo = productRepo;
    }

    /// <summary>
    /// POST /api/orders — оформление заказа
    /// </summary>
    [HttpPost]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<OrderResponse>> CreateOrder(
        [FromBody] OrderCreateRequest request,
        CancellationToken ct = default)
    {
        if (!ModelState.IsValid)
            return BadRequest(new { error = "Некорректные данные формы" });

        if (request.Items is null || request.Items.Count == 0)
            return BadRequest(new { error = "Корзина пуста" });

        var productIds = request.Items.Select(i => i.ProductId).Distinct();
        var products = await _productRepo.GetAllAsync(
            p => productIds.Contains(p.ID), 
            0,
            100,
            ct 
        );

        var productDict = products.ToDictionary(p => p.ID, p => p);
        var missingIds = productIds.Except(productDict.Keys);

        if (missingIds.Any())
            return NotFound(new { error = $"Товары не найдены: {string.Join(", ", missingIds)}" });

        var order = new Order
        {
            CustomerName = request.CustomerName.Trim(),
            Phone = request.Phone.Trim(),
            Address = request.Address.Trim(),
            Comment = request.Comment?.Trim(),
            Status = OrderStatus.New,
            CreatedAt = DateTime.UtcNow,
            Items = new List<OrderItem>()
        };

        decimal total = 0;
        foreach (var itemReq in request.Items)
        {
            var product = productDict[itemReq.ProductId];
            var orderItem = new OrderItem
            {
                ProductId = product.ID,
                Quantity = itemReq.Quantity,
                PriceAtOrder = product.Price 
            };
            total += product.Price * itemReq.Quantity;
            order.Items.Add(orderItem);
        }
        order.TotalPrice = total;

        var createdOrder = await _orderRepo.CreateOrderWithItemsAsync(
            order, order.Items, ct);

        return CreatedAtAction(nameof(GetOrder), new { id = createdOrder.ID },
            new OrderResponse(
                createdOrder.ID,
                createdOrder.CustomerName,
                createdOrder.TotalPrice,
                createdOrder.Status.ToString(),
                createdOrder.CreatedAt));
    }

    /// <summary>
    /// GET /api/orders/{id} — информация о заказе
    /// </summary>
    [HttpGet("{id:long}")]
    public async Task<ActionResult<OrderResponse>> GetOrder(
        long id,
        CancellationToken ct = default)
    {
        var order = await _orderRepo.GetAsync(o => o.ID == id, ct);

        if (order is null)
            return NotFound(new { error = $"Заказ с ID {id} не найден" });

        return Ok(new OrderResponse(
            order.ID,
            order.CustomerName,
            order.TotalPrice,
            order.Status.ToString(),
            order.CreatedAt));
    }

    /// <summary>
    /// GET /api/orders/my?phone=+79991234567 — история заказов по телефону
    /// </summary>
    [HttpGet("my")]
    public async Task<ActionResult<IEnumerable<OrderResponse>>> GetOrdersByPhone(
        [FromQuery] string phone,
        CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(phone))
            return BadRequest(new { error = "Укажите телефон" });

        var orders = await _orderRepo.GetByPhoneAsync(phone, take: 10, ct);

        var response = orders.Select(o => new OrderResponse(
            o.ID, o.CustomerName, o.TotalPrice, o.Status.ToString(), o.CreatedAt));

        return Ok(response);
    }
}