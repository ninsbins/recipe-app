# Recipe Manager

A full-stack web application for managing recipes, tracking ingredient inventory, and generating smart shopping lists. Built with Next.js, TypeScript, and SQLite.

## Features

### 🍳 Recipe Management
- Create, read, update, and delete recipes
- Add detailed instructions, prep/cook times, and servings
- Organize recipes with categories (Breakfast, Lunch, Dinner, etc.)
- Tag recipes (Vegetarian, Quick, Gluten-Free, etc.)
- Search and filter recipes
- Scale recipe servings automatically

### 📦 Inventory Tracking
- Track ingredient quantities in your pantry
- Update inventory levels easily
- Support for multiple units (g, kg, ml, l, cups, tbsp, etc.)
- Automatic unit conversion

### 🛒 Smart Shopping Lists
- Generate shopping lists from selected recipes
- Automatically calculate missing ingredients
- Compare recipe requirements with current inventory
- Check off items as you shop
- Support for multiple shopping lists

### 🔄 Unit Conversion
- Automatic conversion between compatible units
- Weight conversions (g, kg, oz, lb)
- Volume conversions (ml, l, cup, tbsp, tsp, fl oz)
- Smart unit suggestions

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Database**: SQLite with better-sqlite3
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Form Handling**: React Hook Form
- **Validation**: Zod

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd recipe-app
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

The database will be automatically initialized with the schema and sample data on first run.

## Project Structure

```
recipe-app/
├── app/                      # Next.js app directory
│   ├── api/                  # API routes
│   │   ├── recipes/          # Recipe CRUD endpoints
│   │   ├── ingredients/      # Ingredient endpoints
│   │   ├── inventory/        # Inventory management
│   │   ├── shopping-lists/   # Shopping list endpoints
│   │   ├── categories/       # Category endpoints
│   │   └── tags/             # Tag endpoints
│   ├── recipes/              # Recipe pages
│   ├── inventory/            # Inventory page
│   ├── shopping-lists/       # Shopping list pages
│   ├── layout.tsx            # Root layout
│   ├── page.tsx              # Home page
│   └── globals.css           # Global styles
├── components/               # React components
│   ├── recipes/              # Recipe components
│   ├── inventory/            # Inventory components
│   ├── shopping/             # Shopping list components
│   ├── ui/                   # Reusable UI components
│   └── Navigation.tsx        # Navigation bar
├── lib/                      # Utility libraries
│   ├── db.ts                 # Database functions
│   ├── units.ts              # Unit conversion logic
│   └── utils.ts              # Helper functions
├── types/                    # TypeScript type definitions
│   └── index.ts
├── database/                 # Database files
│   ├── schema.sql            # Database schema
│   ├── seed.sql              # Sample data
│   └── recipes.db            # SQLite database (generated)
└── docs/                     # Documentation
    ├── ARCHITECTURE.md       # System architecture
    ├── SYSTEM_DESIGN.md      # Design diagrams
    └── IMPLEMENTATION_GUIDE.md # Implementation details
```

## API Endpoints

### Recipes
- `GET /api/recipes` - List all recipes (with filters)
- `GET /api/recipes/[id]` - Get recipe by ID
- `POST /api/recipes` - Create new recipe
- `PUT /api/recipes/[id]` - Update recipe
- `DELETE /api/recipes/[id]` - Delete recipe

### Ingredients
- `GET /api/ingredients` - List all ingredients
- `GET /api/ingredients?q=search` - Search ingredients
- `POST /api/ingredients` - Create new ingredient

### Inventory
- `GET /api/inventory` - Get all inventory items
- `POST /api/inventory` - Add/update inventory item
- `DELETE /api/inventory?ingredient_id=X` - Remove from inventory

### Shopping Lists
- `GET /api/shopping-lists` - List all shopping lists
- `POST /api/shopping-lists` - Create shopping list
- `POST /api/shopping-lists/generate` - Generate from recipes
- `PATCH /api/shopping-lists` - Update list/item status
- `DELETE /api/shopping-lists?id=X` - Delete shopping list

### Categories & Tags
- `GET /api/categories` - List all categories
- `POST /api/categories` - Create category
- `GET /api/tags` - List all tags
- `POST /api/tags` - Create tag

## Database Schema

The application uses SQLite with the following main tables:

- **recipes** - Recipe information
- **ingredients** - Master ingredient list
- **recipe_ingredients** - Recipe-ingredient relationships
- **inventory** - Current ingredient stock
- **shopping_lists** - Shopping list headers
- **shopping_list_items** - Shopping list items
- **categories** - Recipe categories
- **tags** - Recipe tags
- **recipe_categories** - Recipe-category relationships
- **recipe_tags** - Recipe-tag relationships

See `database/schema.sql` for the complete schema.

## Usage Examples

### Creating a Recipe

1. Navigate to "Recipes" → "New Recipe"
2. Fill in recipe details (name, description, instructions)
3. Add ingredients with quantities and units
4. Select categories and tags
5. Set prep time, cook time, and servings
6. Click "Create Recipe"

### Tracking Inventory

1. Go to "Inventory"
2. Click "Add Ingredient"
3. Select ingredient and enter quantity with unit
4. Click "Save"
5. Update quantities as you use ingredients

### Generating Shopping Lists

1. Go to "Shopping Lists"
2. Click "Generate from Recipes"
3. Select recipes you want to cook
4. Adjust servings if needed
5. Click "Generate List"
6. The app calculates what you need based on your inventory
7. Check off items as you shop

### Scaling Recipes

1. Open any recipe
2. Use the servings adjuster
3. All ingredient quantities update automatically
4. Units are converted for readability

## Unit Conversion

The app supports automatic conversion between:

**Weight Units:**
- Grams (g)
- Kilograms (kg)
- Ounces (oz)
- Pounds (lb)

**Volume Units:**
- Milliliters (ml)
- Liters (l)
- Cups
- Tablespoons (tbsp)
- Teaspoons (tsp)
- Fluid ounces (fl oz)

**Count Units:**
- Piece
- Clove
- Slice
- Whole
- Can
- Package

## Development

### Running Tests
```bash
npm test
```

### Building for Production
```bash
npm run build
npm start
```

### Linting
```bash
npm run lint
```

## Sample Data

The application comes with sample data including:
- 3 recipes (Spaghetti Carbonara, Chicken Stir Fry, Chocolate Chip Cookies)
- 20 common ingredients
- 6 categories
- 10 tags
- Sample inventory items

## Future Enhancements

- [ ] Meal planning calendar
- [ ] Nutritional information
- [ ] Recipe import/export
- [ ] Image upload for recipes
- [ ] Recipe ratings and reviews
- [ ] Cost tracking
- [ ] Ingredient substitutions
- [ ] Voice input
- [ ] Mobile app
- [ ] Multi-user support

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

ISC

## Author

Created as a comprehensive recipe management solution.

## Acknowledgments

- Next.js team for the amazing framework
- Tailwind CSS for the utility-first CSS framework
- Lucide for the beautiful icons
- better-sqlite3 for the fast SQLite implementation