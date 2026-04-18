CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  price REAL NOT NULL,
  emoji TEXT NOT NULL,
  category TEXT
);

CREATE TABLE IF NOT EXISTS cart_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  author TEXT NOT NULL,
  rating INTEGER NOT NULL,
  comment TEXT,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

INSERT INTO products (name, description, price, emoji, category) VALUES
  ('Wireless Headphones', 'Premium noise-cancelling over-ear headphones with 30hr battery life.', 79.99, '🎧', 'Electronics'),
  ('Running Shoes', 'Lightweight breathable sneakers for everyday running and training.', 59.99, '👟', 'Footwear'),
  ('Coffee Maker', 'Programmable 12-cup drip coffee maker with built-in grinder.', 49.99, '☕', 'Kitchen'),
  ('Yoga Mat', 'Non-slip eco-friendly yoga mat, 6mm thick with carrying strap.', 29.99, '🧘', 'Sports'),
  ('Sunglasses', 'Polarized UV400 protection sunglasses with titanium frame.', 39.99, '🕶️', 'Accessories'),
  ('Backpack', '30L waterproof hiking backpack with laptop compartment.', 54.99, '🎒', 'Bags'),
  ('Smart Watch', 'Fitness tracker with heart rate monitor, GPS, and 7-day battery.', 129.99, '⌚', 'Electronics'),
  ('Cookbook', 'The complete guide to Mediterranean cooking with 200+ recipes.', 24.99, '📖', 'Books'),
  ('Desk Lamp', 'LED desk lamp with adjustable brightness and USB charging port.', 34.99, '💡', 'Home'),
  ('Water Bottle', 'Insulated stainless steel bottle, keeps drinks cold 24hrs.', 19.99, '🍶', 'Sports'),
  ('Mechanical Keyboard', 'Compact TKL mechanical keyboard with RGB backlight.', 89.99, '⌨️', 'Electronics'),
  ('Scented Candle', 'Hand-poured soy wax candle, lavender & vanilla scent, 50hr burn.', 18.99, '🕯️', 'Home'),
  ('Wireless Mouse', 'Ergonomic silent wireless mouse with 18-month battery life.', 29.99, '🖱️', 'Electronics'),
  ('Resistance Bands', 'Set of 5 resistance bands for home workouts, various strengths.', 22.99, '💪', 'Sports'),
  ('Portable Speaker', 'Waterproof Bluetooth speaker with 360° sound and 12hr battery.', 44.99, '🔊', 'Electronics'),
  ('Notebook Set', 'Pack of 3 hardcover dotted notebooks, A5 size.', 16.99, '📓', 'Stationery'),
  ('Plant Pot', 'Ceramic self-watering plant pot with drainage tray, 6 inch.', 14.99, '🪴', 'Home'),
  ('Protein Powder', 'Whey protein isolate, chocolate flavor, 2lb bag, 30 servings.', 34.99, '💊', 'Nutrition'),
  ('Umbrella', 'Windproof compact travel umbrella with auto open/close.', 21.99, '☂️', 'Accessories'),
  ('Board Game', 'Strategy board game for 2-6 players, ages 10+, 60min playtime.', 32.99, '🎲', 'Toys');

INSERT INTO reviews (product_id, author, rating, comment) VALUES
  (1, 'Alice M.', 5, 'Amazing sound quality and the noise cancellation is top notch!'),
  (1, 'Bob K.', 4, 'Very comfortable for long sessions. Battery lasts forever.'),
  (1, 'Carol T.', 5, 'Best headphones I have ever owned. Worth every penny.'),
  (2, 'David R.', 5, 'Super lightweight, my feet feel great after long runs.'),
  (2, 'Emma S.', 4, 'Great fit and breathable. Runs slightly small so size up.'),
  (3, 'Frank L.', 4, 'Makes great coffee and the timer feature is super convenient.'),
  (3, 'Grace H.', 3, 'Good coffee maker but a bit noisy in the morning.'),
  (4, 'Henry P.', 5, 'Perfect thickness and grip. Love the carrying strap.'),
  (5, 'Isla W.', 5, 'Stylish and the polarization really makes a difference outdoors.'),
  (6, 'Jack N.', 4, 'Sturdy and fits all my gear. The laptop sleeve is a nice touch.');
