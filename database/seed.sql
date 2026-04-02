-- Seed data for UC-POS MVP

-- Insert merchant
INSERT INTO merchants (name, email, phone) VALUES 
('Test Restaurant', 'merchant@testrestaurant.com', '+1234567890');

-- Insert outlet (assuming merchant_id = 1)
INSERT INTO outlets (merchant_id, name, location) VALUES 
(1, 'Main Branch', '123 Main Street, Downtown');

-- Insert menu categories (assuming outlet_id = 1)
INSERT INTO menu_categories (outlet_id, name) VALUES 
(1, 'Appetizers'),
(1, 'Main Course'),
(1, 'Beverages');

-- Insert menu items
-- Appetizers (category_id = 1)
INSERT INTO menu_items (category_id, name, description, price, is_available) VALUES 
(1, 'Spring Rolls', 'Crispy vegetable spring rolls with sweet chili sauce', 6.99, true),
(1, 'Garlic Bread', 'Toasted bread with garlic butter and herbs', 4.99, true),
(1, 'Caesar Salad', 'Fresh romaine lettuce with caesar dressing and croutons', 8.99, true),
(1, 'Soup of the Day', 'Daily special soup with fresh ingredients', 5.99, true);

-- Main Course (category_id = 2)
INSERT INTO menu_items (category_id, name, description, price, is_available) VALUES 
(2, 'Grilled Chicken', 'Tender grilled chicken breast with herbs and spices', 14.99, true),
(2, 'Beef Burger', 'Juicy beef patty with lettuce, tomato, and special sauce', 12.99, true),
(2, 'Pasta Carbonara', 'Classic Italian pasta with bacon, eggs, and parmesan', 13.99, true),
(2, 'Vegetable Stir Fry', 'Mixed vegetables stir-fried with soy sauce and ginger', 11.99, true);

-- Beverages (category_id = 3)
INSERT INTO menu_items (category_id, name, description, price, is_available) VALUES 
(3, 'Fresh Orange Juice', 'Freshly squeezed orange juice', 3.99, true),
(3, 'Cappuccino', 'Espresso with steamed milk foam', 4.99, true),
(3, 'Iced Tea', 'Refreshing iced tea with lemon', 2.99, true),
(3, 'Mineral Water', 'Bottled mineral water', 1.99, true);
