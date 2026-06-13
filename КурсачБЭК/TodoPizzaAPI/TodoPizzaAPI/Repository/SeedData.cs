using TodoPizzaAPI.Models;

namespace TodoPizzaAPI.Repository;

public static class SeedData
{
    public static void Initialize(AppDbContext db)
    {
        if (db.Products.Any()) return;

        var products = new List<Product>
        {
            // Пицца
            new Product {
                Name = "Маргарита",
                Description = "Томатный соус, моцарелла, базилик",
                Price = 399,
                Category = ProductCategory.Pizza,
                ImageUrl = "/images/pizzas/margarita.jpg",
                IsActive = true
            },
            new Product {
                Name = "Пепперони",
                Description = "Томатный соус, моцарелла, пепперони",
                Price = 449,
                Category = ProductCategory.Pizza,
                ImageUrl = "/images/pizzas/pepperoni.jpg",
                IsActive = true
            },
            new Product {
                Name = "Четыре сыра",
                Description = "Моцарелла, чеддер, пармезан, дорблю",
                Price = 499,
                Category = ProductCategory.Pizza,
                ImageUrl = "/images/pizzas/four-cheese.jpg",
                IsActive = true
            },

            // Напитки
            new Product {
                Name = "Кола 0.5 л",
                Description = "Классический освежающий напиток",
                Price = 99,
                Category = ProductCategory.Drink,
                ImageUrl = "/images/drinks/cola.jpg",
                IsActive = true
            },
            new Product {
                Name = "Фанта 0.5 л",
                Description = "Апельсиновый газированный напиток",
                Price = 99,
                Category = ProductCategory.Drink,
                ImageUrl = "/images/drinks/fanta.jpg",
                IsActive = true
            },
            new Product {
                Name = "Морс ягодный",
                Description = "Натуральный морс из лесных ягод",
                Price = 129,
                Category = ProductCategory.Drink,
                ImageUrl = "/images/drinks/mors.jpg",
                IsActive = true
            }
        };

        db.Products.AddRange(products);
        db.SaveChanges();
    }
}
