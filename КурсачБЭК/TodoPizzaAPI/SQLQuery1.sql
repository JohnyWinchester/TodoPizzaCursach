use master;
GO
INSERT INTO  [TodoPizza].dbo.Products (Name, Description, Price, ImageUrl, Category, IsActive) VALUES
('Гавайская', 'Томатный соус, моцарелла, ветчина, ананасы', 449, '/images/pizzas/hawaiian.jpg', 'Pizza', 1),
('Барбекю', 'Соус барбекю, моцарелла, курица, бекон, красный лук, маринованные огурцы', 549, '/images/pizzas/bbq.jpg', 'Pizza', 1),
('Чоризо', 'Томатный соус, моцарелла, острая колбаса чоризо, перец халапеньо', 499, '/images/pizzas/chorizo.jpg', 'Pizza', 1),
('Грибная', 'Сливочный соус, моцарелла, шампиньоны, белый гриб, трюфельное масло', 479, '/images/pizzas/mushroom.jpg', 'Pizza', 1),
('Мясная', 'Томатный соус, моцарелла, пепперони, ветчина, бекон, охотничьи колбаски', 599, '/images/pizzas/meat.jpg', 'Pizza', 1),

('Спрайт 0.5 л', 'Лимонно-лаймовый газированный напиток', 99, '/images/drinks/sprite.jpg', 'Drink', 1),
('Минеральная вода 0.5 л', 'Газированная минеральная вода без добавок', 79, '/images/drinks/water.jpg', 'Drink', 1),
('Холодный чай персик 0.5 л', 'Зелёный чай с персиковым вкусом', 119, '/images/drinks/tea-peach.jpg', 'Drink', 1),
('Энергетик 0.25 л', 'Энергетический напиток с таурином', 149, '/images/drinks/energy.jpg', 'Drink', 1),
('Лимонад домашний 0.5 л', 'Домашний лимонад с мятой и лимоном', 139, '/images/drinks/lemonade.jpg', 'Drink', 1);