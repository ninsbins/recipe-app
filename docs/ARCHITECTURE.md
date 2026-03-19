# Recipe Management Application - Architecture Plan

## Technology Stack

- **Frontend Framework**: Next.js 14+ (React with App Router)
- **Language**: TypeScript
- **Database**: SQLite (local file storage)
- **Database Library**: better-sqlite3
- **Styling**: Tailwind CSS
- **Form Handling**: React Hook Form
- **Validation**: Zod

## Database Schema

### Tables

#### 1. recipes
```sql
CREATE TABLE recipes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  instructions TEXT NOT NULL,
  prep_time INTEGER, -- in minutes
  cook_time INTEGER, -- in minutes
  servings INTEGER DEFAULT 4,
  image_url TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### 2. categories
```sql
CREATE TABLE categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### 3. recipe_categories (junction table)
```sql
CREATE TABLE recipe_categories (
  recipe_id INTEGER NOT NULL,
  category_id INTEGER NOT NULL,
  PRIMARY KEY (recipe_id, category_id),
  FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);
```

#### 4. tags
```sql
CREATE TABLE tags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### 5. recipe_tags (junction table)
```sql
CREATE TABLE recipe_tags (
  recipe_id INTEGER NOT NULL,
  tag_id INTEGER NOT NULL,
  PRIMARY KEY (recipe_id, tag_id),
  FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
  FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
);
```

#### 6. ingredients
```sql
CREATE TABLE ingredients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  default_unit TEXT, -- e.g., 'g', 'ml', 'cup', 'piece'
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### 7. recipe_ingredients
```sql
CREATE TABLE recipe_ingredients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  recipe_id INTEGER NOT NULL,
  ingredient_id INTEGER NOT NULL,
  quantity REAL NOT NULL,
  unit TEXT NOT NULL,
  notes TEXT, -- e.g., "chopped", "diced"
  FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
  FOREIGN KEY (ingredient_id) REFERENCES ingredients(id)
);
```

#### 8. inventory
```sql
CREATE TABLE inventory (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ingredient_id INTEGER NOT NULL UNIQUE,
  quantity REAL NOT NULL DEFAULT 0,
  unit TEXT NOT NULL,
  last_updated DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ingredient_id) REFERENCES ingredients(id) ON DELETE CASCADE
);
```

#### 9. shopping_lists
```sql
CREATE TABLE shopping_lists (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  completed BOOLEAN DEFAULT 0
);
```

#### 10. shopping_list_items
```sql
CREATE TABLE shopping_list_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  shopping_list_id INTEGER NOT NULL,
  ingredient_id INTEGER NOT NULL,
  quantity REAL NOT NULL,
  unit TEXT NOT NULL,
  checked BOOLEAN DEFAULT 0,
  FOREIGN KEY (shopping_list_id) REFERENCES shopping_lists(id) ON DELETE CASCADE,
  FOREIGN KEY (ingredient_id) REFERENCES ingredients(id)
);
```

## Project Structure

```
recipe-app/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── recipes/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts
│   │   │   ├── ingredients/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts
│   │   │   ├── inventory/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts
│   │   │   ├── shopping-lists/
│   │   │   │   ├── route.ts
│   │   │   │   ├── [id]/
│   │   │   │   │   └── route.ts
│   │   │   │   └── generate/
│   │   │   │       └── route.ts
│   │   │   ├── categories/
│   │   │   │   └── route.ts
│   │   │   └── tags/
│   │   │       └── route.ts
│   │   ├── recipes/
│   │   │   ├── page.tsx
│   │   │   ├── [id]/
│   │   │   │   └── page.tsx
│   │   │   └── new/
│   │   │       └── page.tsx
│   │   ├── inventory/
│   │   │   └── page.tsx
│   │   ├── shopping-lists/
│   │   │   ├── page.tsx
│   │   │   └── [id]/
│   │   │       └── page.tsx
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── recipes/
│   │   │   ├── RecipeCard.tsx
│   │   │   ├── RecipeForm.tsx
│   │   │   ├── RecipeList.tsx
│   │   │   ├── RecipeDetail.tsx
│   │   │   └── RecipeSearch.tsx
│   │   ├── inventory/
│   │   │   ├── InventoryList.tsx
│   │   │   └── InventoryItem.tsx
│   │   ├── shopping/
│   │   │   ├── ShoppingListCard.tsx
│   │   │   ├── ShoppingListForm.tsx
│   │   │   └── ShoppingListItem.tsx
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Select.tsx
│   │   │   ├── Modal.tsx
│   │   │   └── Card.tsx
│   │   └── Navigation.tsx
│   ├── lib/
│   │   ├── db.ts
│   │   ├── units.ts
│   │   └── utils.ts
│   └── types/
│       └── index.ts
├── database/
│   ├── schema.sql
│   ├── seed.sql
│   └── recipes.db (generated)
├── public/
│   └── images/
├── package.json
├── tsconfig.json
├── tailwind.config.js
├── next.config.js
└── README.md
```

## Key Features

### 1. Recipe Management
- **CRUD Operations**: Create, read, update, delete recipes
- **Recipe Details**: Name, description, instructions, prep/cook time, servings
- **Categorization**: Assign multiple categories (Breakfast, Lunch, Dinner, Dessert, etc.)
- **Tagging**: Add custom tags (Vegetarian, Gluten-Free, Quick, etc.)
- **Search**: Full-text search across recipe names, descriptions, and ingredients
- **Scaling**: Adjust ingredient quantities based on desired servings

### 2. Ingredient Management
- **Ingredient Database**: Centralized list of all ingredients
- **Recipe Ingredients**: Link ingredients to recipes with quantities and units
- **Unit Support**: Multiple units (g, kg, ml, l, cup, tbsp, tsp, piece, etc.)

### 3. Inventory Tracking
- **Current Stock**: Track what ingredients you have and their quantities
- **Update Inventory**: Add, remove, or adjust ingredient quantities
- **Low Stock Alerts**: Visual indicators for low inventory items

### 4. Shopping List Generation
- **Auto-Generate**: Create shopping lists from selected recipes
- **Smart Calculation**: Compare recipe requirements with current inventory
- **Manual Editing**: Add/remove items manually
- **Check-off Items**: Mark items as purchased
- **Multiple Lists**: Support for multiple shopping lists

### 5. Unit Conversion
- **Automatic Conversion**: Convert between compatible units
- **Conversion Rules**:
  - Weight: g ↔ kg ↔ oz ↔ lb
  - Volume: ml ↔ l ↔ cup ↔ tbsp ↔ tsp ↔ fl oz
  - Custom conversions for common ingredients

## API Endpoints

### Recipes
- `GET /api/recipes` - List all recipes (with search/filter)
- `GET /api/recipes/[id]` - Get recipe details
- `POST /api/recipes` - Create new recipe
- `PUT /api/recipes/[id]` - Update recipe
- `DELETE /api/recipes/[id]` - Delete recipe

### Ingredients
- `GET /api/ingredients` - List all ingredients
- `GET /api/ingredients/[id]` - Get ingredient details
- `POST /api/ingredients` - Create new ingredient
- `PUT /api/ingredients/[id]` - Update ingredient
- `DELETE /api/ingredients/[id]` - Delete ingredient

### Inventory
- `GET /api/inventory` - Get all inventory items
- `GET /api/inventory/[id]` - Get specific inventory item
- `POST /api/inventory` - Add/update inventory item
- `PUT /api/inventory/[id]` - Update inventory quantity
- `DELETE /api/inventory/[id]` - Remove from inventory

### Shopping Lists
- `GET /api/shopping-lists` - List all shopping lists
- `GET /api/shopping-lists/[id]` - Get shopping list details
- `POST /api/shopping-lists` - Create new shopping list
- `POST /api/shopping-lists/generate` - Generate from recipes
- `PUT /api/shopping-lists/[id]` - Update shopping list
- `DELETE /api/shopping-lists/[id]` - Delete shopping list

### Categories & Tags
- `GET /api/categories` - List all categories
- `POST /api/categories` - Create category
- `GET /api/tags` - List all tags
- `POST /api/tags` - Create tag

## User Interface Pages

### 1. Home Page (`/`)
- Dashboard with quick stats
- Recent recipes
- Low inventory alerts
- Active shopping lists

### 2. Recipes Page (`/recipes`)
- Grid/list view of all recipes
- Search bar
- Filter by category/tags
- Sort options (name, date, prep time)

### 3. Recipe Detail Page (`/recipes/[id]`)
- Full recipe information
- Ingredient list with scaling
- Instructions
- Edit/delete buttons
- "Add to Shopping List" button

### 4. Recipe Form (`/recipes/new` or `/recipes/[id]/edit`)
- Recipe information fields
- Dynamic ingredient input
- Category/tag selection
- Image upload (optional)

### 5. Inventory Page (`/inventory`)
- List of all ingredients in stock
- Quantity display
- Quick add/update controls
- Search/filter functionality

### 6. Shopping Lists Page (`/shopping-lists`)
- List of all shopping lists
- Create new list button
- Generate from recipes button

### 7. Shopping List Detail (`/shopping-lists/[id]`)
- List items with checkboxes
- Add/remove items
- Mark as complete

## Unit Conversion Logic

```typescript
// Example conversion factors
const conversions = {
  weight: {
    g: 1,
    kg: 1000,
    oz: 28.35,
    lb: 453.59
  },
  volume: {
    ml: 1,
    l: 1000,
    cup: 236.59,
    tbsp: 14.79,
    tsp: 4.93,
    'fl oz': 29.57
  }
};

function convertUnit(quantity: number, fromUnit: string, toUnit: string): number {
  // Implementation for unit conversion
  // Convert to base unit, then to target unit
}
```

## Shopping List Generation Algorithm

1. User selects recipes to cook
2. System calculates total ingredient requirements
3. Compare with current inventory
4. Calculate missing quantities
5. Group by ingredient
6. Create shopping list with net quantities needed

```typescript
function generateShoppingList(recipeIds: number[], servingsMultiplier: number = 1) {
  // 1. Get all ingredients from selected recipes
  // 2. Scale quantities based on servings
  // 3. Get current inventory
  // 4. Calculate difference (needed - available)
  // 5. Create shopping list items for missing ingredients
}
```

## Development Phases

### Phase 1: Foundation (Tasks 1-5)
- Project setup
- Database configuration
- Basic structure

### Phase 2: Backend API (Tasks 6-8)
- Recipe API endpoints
- Inventory API endpoints
- Shopping list API endpoints

### Phase 3: Frontend Core (Tasks 9-13)
- Recipe pages
- Inventory interface
- Shopping list interface

### Phase 4: Advanced Features (Tasks 14-16)
- Categories and tags
- Unit conversion
- Search functionality

### Phase 5: Polish (Tasks 17-20)
- Styling
- Validation
- Testing
- Documentation

## Next Steps

Once you approve this architecture, we can switch to Code mode to begin implementation. The development will follow the todo list order, building the application incrementally with testing at each stage.