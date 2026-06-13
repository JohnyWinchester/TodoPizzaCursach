namespace TodoPizzaAPI.DTOs;

public record ProductCreateRequest(
    string Name,
    string Description,
    decimal Price,
    string ImageUrl,
    string Category,
    bool IsActive = true);
