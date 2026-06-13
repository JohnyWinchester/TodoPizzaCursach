using Microsoft.AspNetCore.Mvc;
using TodoPizzaAPI.DTOs;
using TodoPizzaAPI.Models;
using TodoPizzaAPI.Repository.Products;

namespace TodoPizzaAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly IProductRepository _productRepo;

    public ProductsController(IProductRepository productRepo)
        => _productRepo = productRepo;

    /// <summary>
    /// GET /api/products?page=1&pageSize=5&sortBy=price&order=desc&q=пепперони
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<PagedResponse<ProductResponse>>> GetProducts(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 5,
        [FromQuery] string sortBy = "id",
        [FromQuery] string order = "asc",
        [FromQuery] string? q = null,
        CancellationToken ct = default)
    {
        await Task.Delay(2000, ct);

        page = Math.Max(1, page);
        pageSize = pageSize is < 1 or > 50 ? 5 : pageSize;
        var skip = (page - 1) * pageSize;

        var items = await _productRepo.GetActivePaginatedAsync(
            skip, pageSize, sortBy, order, q, ct);

        var total = await _productRepo.GetActiveCountAsync(q, ct);

        var response = items.Select(p => new ProductResponse(
            p.ID, p.Name, p.Description, p.Price,
            p.ImageUrl, p.Category.ToString(), p.IsActive));

        return Ok(new PagedResponse<ProductResponse>(response, total, page, pageSize));
    }

    /// <summary>
    /// GET /api/products/{id} — детальная информация
    /// </summary>
    [HttpGet("{id:long}")]
    public async Task<ActionResult<ProductResponse>> GetProduct(
        long id,
        CancellationToken ct = default)
    {
        var product = await _productRepo.GetActiveAsync(id, ct);

        if (product is null)
            return NotFound(new { error = $"Товар с ID {id} не найден" });

        return Ok(new ProductResponse(
            product.ID, product.Name, product.Description, product.Price,
            product.ImageUrl, product.Category.ToString(), product.IsActive));
    }

    /// <summary>
    /// POST /api/products — создание товара (опционально, для админки)
    /// </summary>
    [HttpPost]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ProductResponse>> CreateProduct(
        [FromBody] ProductCreateRequest request,
        CancellationToken ct = default)
    {
        if (!ModelState.IsValid)
            return BadRequest(new { error = "Некорректные данные" });

        if (!Enum.TryParse<ProductCategory>(request.Category, ignoreCase: true, out var category))
            return BadRequest(new { error = $"Неверная категория: {request.Category}" });

        var product = new Product
        {
            Name = request.Name.Trim(),
            Description = request.Description?.Trim() ?? string.Empty,
            Price = request.Price,
            ImageUrl = request.ImageUrl.Trim(),
            Category = category,
            IsActive = request.IsActive
        };

        await _productRepo.AddAsync(product);

        return CreatedAtAction(nameof(GetProduct), new { id = product.ID },
            new ProductResponse(
                product.ID, product.Name, product.Description, product.Price,
                product.ImageUrl, product.Category.ToString(), product.IsActive));
    }
}