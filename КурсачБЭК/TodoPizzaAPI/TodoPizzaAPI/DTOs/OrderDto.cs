namespace TodoPizzaAPI.DTOs;

public record OrderItemRequest(long ProductId, int Quantity, decimal Price);
public record OrderCreateRequest(
    string CustomerName,
    string Phone,
    string Address,
    string? Comment,
    List<OrderItemRequest> Items);
public record OrderResponse(
    long ID,
    string CustomerName,
    decimal TotalPrice,
    string Status,
    DateTime CreatedAt);
