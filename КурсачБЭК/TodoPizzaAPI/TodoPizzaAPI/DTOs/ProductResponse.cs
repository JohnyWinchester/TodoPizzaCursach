namespace TodoPizzaAPI.DTOs;

public record ProductResponse(
    long ID,
    string Name,
    string Description,
    decimal Price,
    string ImageUrl,
    string Category,
    bool IsActive);
