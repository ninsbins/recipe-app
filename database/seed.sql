-- Seed data for Recipe Management App

-- Insert Categories
INSERT OR IGNORE INTO categories (name) VALUES 
  ('Breakfast'),
  ('Lunch'),
  ('Dinner'),
  ('Dessert'),
  ('Snack'),
  ('Appetizer');

-- Insert Tags
INSERT OR IGNORE INTO tags (name) VALUES 
  ('Vegetarian'),
  ('Vegan'),
  ('Gluten-Free'),
  ('Quick'),
  ('Easy'),
  ('Healthy'),
  ('Comfort Food'),
  ('Italian'),
  ('Mexican'),
  ('Asian');

-- Insert Ingredients
INSERT OR IGNORE INTO ingredients (name, default_unit) VALUES 
  ('Spaghetti', 'g'),
  ('Eggs', 'piece'),
  ('Bacon', 'g'),
  ('Parmesan Cheese', 'g'),
  ('Black Pepper', 'tsp'),
  ('Salt', 'tsp'),
  ('Olive Oil', 'tbsp'),
  ('Garlic', 'clove'),
  ('Tomatoes', 'piece'),
  ('Onion', 'piece'),
  ('Chicken Breast', 'g'),
  ('Rice', 'g'),
  ('Flour', 'g'),
  ('Sugar', 'g'),
  ('Butter', 'g'),
  ('Milk', 'ml'),
  ('Vanilla Extract', 'tsp'),
  ('Baking Powder', 'tsp'),
  ('Chocolate Chips', 'g'),
  ('Bell Pepper', 'piece');

-- Insert Sample Recipe: Spaghetti Carbonara
INSERT INTO recipes (name, description, instructions, prep_time, cook_time, servings) 
VALUES (
  'Spaghetti Carbonara',
  'Classic Italian pasta dish with eggs, cheese, and bacon',
  '1. Bring a large pot of salted water to boil and cook spaghetti according to package directions.
2. While pasta cooks, fry bacon in a large skillet until crispy. Remove and set aside.
3. In a bowl, whisk together eggs, grated Parmesan, and black pepper.
4. Drain pasta, reserving 1 cup of pasta water.
5. Add hot pasta to the skillet with bacon fat. Remove from heat.
6. Quickly stir in egg mixture, adding pasta water as needed to create a creamy sauce.
7. Add bacon back in, toss to combine, and serve immediately.',
  10,
  20,
  4
);

-- Link Carbonara to categories and tags
INSERT INTO recipe_categories (recipe_id, category_id) VALUES 
  (1, 3), -- Dinner
  (1, 2); -- Lunch

INSERT INTO recipe_tags (recipe_id, tag_id) VALUES 
  (1, 4), -- Quick
  (1, 7), -- Comfort Food
  (1, 8); -- Italian

-- Add ingredients to Carbonara
INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit, notes) VALUES 
  (1, 1, 400, 'g', ''),
  (1, 2, 4, 'piece', 'large'),
  (1, 3, 200, 'g', 'diced'),
  (1, 4, 100, 'g', 'grated'),
  (1, 5, 1, 'tsp', 'freshly ground');

-- Insert Sample Recipe: Chicken Stir Fry
INSERT INTO recipes (name, description, instructions, prep_time, cook_time, servings) 
VALUES (
  'Chicken Stir Fry',
  'Quick and healthy Asian-inspired chicken and vegetable stir fry',
  '1. Cut chicken into bite-sized pieces and season with salt and pepper.
2. Heat oil in a wok or large skillet over high heat.
3. Add chicken and cook until golden, about 5-6 minutes. Remove and set aside.
4. Add more oil if needed, then add garlic and vegetables.
5. Stir fry vegetables for 3-4 minutes until tender-crisp.
6. Return chicken to the pan, add sauce, and toss to combine.
7. Serve hot over rice.',
  15,
  15,
  4
);

-- Link Stir Fry to categories and tags
INSERT INTO recipe_categories (recipe_id, category_id) VALUES 
  (2, 3), -- Dinner
  (2, 2); -- Lunch

INSERT INTO recipe_tags (recipe_id, tag_id) VALUES 
  (2, 4), -- Quick
  (2, 5), -- Easy
  (2, 6), -- Healthy
  (2, 10); -- Asian

-- Add ingredients to Stir Fry
INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit, notes) VALUES 
  (2, 11, 500, 'g', 'cut into pieces'),
  (2, 20, 2, 'piece', 'sliced'),
  (2, 10, 1, 'piece', 'sliced'),
  (2, 8, 3, 'clove', 'minced'),
  (2, 7, 2, 'tbsp', ''),
  (2, 6, 0.5, 'tsp', ''),
  (2, 12, 300, 'g', 'cooked');

-- Insert Sample Recipe: Chocolate Chip Cookies
INSERT INTO recipes (name, description, instructions, prep_time, cook_time, servings) 
VALUES (
  'Chocolate Chip Cookies',
  'Classic homemade chocolate chip cookies',
  '1. Preheat oven to 375°F (190°C).
2. Cream together butter and sugars until fluffy.
3. Beat in eggs and vanilla extract.
4. In a separate bowl, whisk together flour, baking powder, and salt.
5. Gradually mix dry ingredients into wet ingredients.
6. Fold in chocolate chips.
7. Drop spoonfuls of dough onto baking sheets.
8. Bake for 10-12 minutes until golden brown.
9. Cool on baking sheet for 5 minutes before transferring to a wire rack.',
  15,
  12,
  24
);

-- Link Cookies to categories and tags
INSERT INTO recipe_categories (recipe_id, category_id) VALUES 
  (3, 4), -- Dessert
  (3, 5); -- Snack

INSERT INTO recipe_tags (recipe_id, tag_id) VALUES 
  (3, 5), -- Easy
  (3, 1); -- Vegetarian

-- Add ingredients to Cookies
INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit, notes) VALUES 
  (3, 13, 280, 'g', 'all-purpose'),
  (3, 15, 225, 'g', 'softened'),
  (3, 14, 200, 'g', 'granulated and brown'),
  (3, 2, 2, 'piece', 'large'),
  (3, 17, 2, 'tsp', ''),
  (3, 18, 1, 'tsp', ''),
  (3, 6, 0.5, 'tsp', ''),
  (3, 19, 300, 'g', '');

-- Add some sample inventory items
INSERT OR IGNORE INTO inventory (ingredient_id, quantity, unit) VALUES 
  (1, 500, 'g'),    -- Spaghetti
  (2, 12, 'piece'), -- Eggs
  (6, 1, 'kg'),     -- Salt
  (7, 500, 'ml'),   -- Olive Oil
  (12, 1000, 'g');  -- Rice

-- Made with Bob
