namespace TodoPizzaAPI.DTOs;

public record PagedResponse<T>(
    IEnumerable<T> Data,
    int Total,
    int Page,
    int PageSize)
{
    public int TotalPages => (int)Math.Ceiling(Total / (double)PageSize);
}
