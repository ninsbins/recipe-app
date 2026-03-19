# Implementation Guide - Recipe Management App

## Quick Start Commands

```bash
# Create Next.js project
npx create-next-app@latest recipe-app --typescript --tailwind --app --no-src

# Install dependencies
cd recipe-app
npm install better-sqlite3
npm install @types/better-sqlite3 --save-dev
npm install react-hook-form zod @hookform/resolvers
npm install lucide-react # for icons

# Run development server
npm run dev
```

## Database Setup Steps

1. Create `database/` directory
2. Create `schema.sql` with table definitions
3. Create `seed.sql` with sample data
4. Create `lib/db.ts` for database connection
5. Initialize database on first run

## File Creation Order

### Phase 1: Foundation
1. `lib/db.ts` - Database connection
2. `types/index.ts` - TypeScript types
3. `database/schema.sql` - Database schema
4. `database/seed.sql` - Sample data
5. `lib/utils.ts` - Utility functions
6. `lib/units.ts` - Unit conversion logic

### Phase 2: API Routes
7. `app/api/recipes/route.ts` - List/Create recipes
8. `app/api/recipes/[id]/route.ts` - Get/Update/Delete recipe
9. `app/api/ingredients/route.ts` - List/Create ingredients
10. `app/api/inventory/route.ts` - Inventory management
11. `app/api/shopping-lists/route.ts` - Shopping lists
12. `app/api/shopping-lists/generate/route.ts` - Generate list

### Phase 3: UI Components
13. `components/ui/Button.tsx`
14. `components/ui/Input.tsx`
15. `components/ui/Card.tsx`
16. `components/Navigation.tsx`
17. `components/recipes/RecipeCard.tsx`
18. `components/recipes/RecipeList.tsx`
19. `components/recipes/RecipeForm.tsx`

### Phase 4: Pages
20. `app/page.tsx` - Home/Dashboard
21. `app/recipes/page.tsx` - Recipe list
22. `app/recipes/[id]/page.tsx` - Recipe detail
23. `app/recipes/new/page.tsx` - Create recipe
24. `app/inventory/page.tsx` - Inventory management
25. `app/shopping-lists/page.tsx` - Shopping lists

## TypeScript Types Reference

```typescript
// Core Types
export interface Recipe {
  id: number;
  name: string;
  description: string | null;
  instructions: string;
  prep_time: number | null;
  cook_time: number | null;
  servings: number;
  image_url: string | null;
  created_at: string;
  updated_at: string;
  categories?: Category[];
  tags?: Tag[];
  ingredients?: RecipeIngredient[];
}

export interface Ingredient {
  id: number;
  name: string;
  default_unit: string | null;
  created_at: string;
}

export interface RecipeIngredient {
  id: number;
  recipe_id: number;
  ingredient_id: number;
  ingredient?: Ingredient;
  quantity: number;
  unit: string;
  notes: string | null;
}

export interface InventoryItem {
  id: number;
  ingredient_id: number;
  ingredient?: Ingredient;
  quantity: number;
  unit: string;
  last_updated: string;
}

export interface ShoppingList {
  id: number;
  name: string;
  created_at: string;
  completed: boolean;
  items?: ShoppingListItem[];
}

export interface ShoppingListItem {
  id: number;
  shopping_list_id: number;
  ingredient_id: number;
  ingredient?: Ingredient;
  quantity: number;
  unit: string;
  checked: boolean;
}

export interface Category {
  id: number;
  name: string;
  created_at: string;
}

export interface Tag {
  id: number;
  name: string;
  created_at: string;
}
```

## Database Helper Functions

```typescript
// lib/db.ts structure
import Database from 'better-sqlite3';

export function getDb() {
  const db = new Database('database/recipes.db');
  db.pragma('foreign_keys = ON');
  return db;
}

export function initializeDatabase() {
  // Read and execute schema.sql
  // Read and execute seed.sql
}

// Recipe queries
export function getAllRecipes() { }
export function getRecipeById(id: number) { }
export function createRecipe(recipe: Recipe) { }
export function updateRecipe(id: number, recipe: Recipe) { }
export function deleteRecipe(id: number) { }

// Ingredient queries
export function getAllIngredients() { }
export function getIngredientById(id: number) { }

// Inventory queries
export function getInventory() { }
export function updateInventoryItem(item: InventoryItem) { }

// Shopping list queries
export function getShoppingLists() { }
export function createShoppingList(name: string) { }
export function generateShoppingList(recipeIds: number[]) { }
```

## Unit Conversion Implementation

```typescript
// lib/units.ts
export type UnitType = 'weight' | 'volume' | 'count';

export interface ConversionFactor {
  [unit: string]: number;
}

export const WEIGHT_CONVERSIONS: ConversionFactor = {
  g: 1,
  kg: 1000,
  oz: 28.3495,
  lb: 453.592,
};

export const VOLUME_CONVERSIONS: ConversionFactor = {
  ml: 1,
  l: 1000,
  cup: 236.588,
  tbsp: 14.7868,
  tsp: 4.92892,
  'fl oz': 29.5735,
};

export function convertUnit(
  quantity: number,
  fromUnit: string,
  toUnit: string
): number {
  // Determine unit type
  // Convert to base unit
  // Convert to target unit
  // Return converted quantity
}

export function getUnitType(unit: string): UnitType {
  if (unit in WEIGHT_CONVERSIONS) return 'weight';
  if (unit in VOLUME_CONVERSIONS) return 'volume';
  return 'count';
}
```

## API Route Pattern

```typescript
// app/api/recipes/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAllRecipes, createRecipe } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const recipes = getAllRecipes();
    return NextResponse.json(recipes);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch recipes' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const recipe = createRecipe(body);
    return NextResponse.json(recipe, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create recipe' },
      { status: 500 }
    );
  }
}
```

## Component Pattern

```typescript
// components/recipes/RecipeCard.tsx
import Link from 'next/link';
import { Recipe } from '@/types';

interface RecipeCardProps {
  recipe: Recipe;
}

export function RecipeCard({ recipe }: RecipeCardProps) {
  return (
    <Link href={`/recipes/${recipe.id}`}>
      <div className="border rounded-lg p-4 hover:shadow-lg transition">
        <h3 className="text-xl font-bold">{recipe.name}</h3>
        <p className="text-gray-600">{recipe.description}</p>
        <div className="flex gap-4 mt-2 text-sm text-gray-500">
          <span>⏱️ {recipe.prep_time + recipe.cook_time} min</span>
          <span>🍽️ {recipe.servings} servings</span>
        </div>
      </div>
    </Link>
  );
}
```

## Shopping List Generation Logic

```typescript
export function generateShoppingList(recipeIds: number[]): ShoppingListItem[] {
  // 1. Get all recipes with ingredients
  const recipes = recipeIds.map(id => getRecipeById(id));
  
  // 2. Aggregate ingredients
  const aggregated = new Map<number, { quantity: number; unit: string }>();
  
  recipes.forEach(recipe => {
    recipe.ingredients.forEach(ing => {
      const existing = aggregated.get(ing.ingredient_id);
      if (existing) {
        // Convert to same unit and add
        const converted = convertUnit(ing.quantity, ing.unit, existing.unit);
        existing.quantity += converted;
      } else {
        aggregated.set(ing.ingredient_id, {
          quantity: ing.quantity,
          unit: ing.unit
        });
      }
    });
  });
  
  // 3. Check inventory
  const inventory = getInventory();
  const shoppingItems: ShoppingListItem[] = [];
  
  aggregated.forEach((needed, ingredientId) => {
    const inStock = inventory.find(i => i.ingredient_id === ingredientId);
    
    if (!inStock) {
      // Need full amount
      shoppingItems.push({
        ingredient_id: ingredientId,
        quantity: needed.quantity,
        unit: needed.unit,
        checked: false
      });
    } else {
      // Calculate deficit
      const available = convertUnit(inStock.quantity, inStock.unit, needed.unit);
      const deficit = needed.quantity - available;
      
      if (deficit > 0) {
        shoppingItems.push({
          ingredient_id: ingredientId,
          quantity: deficit,
          unit: needed.unit,
          checked: false
        });
      }
    }
  });
  
  return shoppingItems;
}
```

## Testing Checklist

- [ ] Create recipe with ingredients
- [ ] View recipe list
- [ ] Search recipes
- [ ] Filter by category/tag
- [ ] Scale recipe servings
- [ ] Add ingredients to inventory
- [ ] Update inventory quantities
- [ ] Generate shopping list from recipes
- [ ] Check off shopping list items
- [ ] Unit conversion accuracy
- [ ] Edit existing recipe
- [ ] Delete recipe
- [ ] Form validation
- [ ] Error handling

## Common Issues & Solutions

### Issue: Database locked
**Solution**: Ensure only one connection is open at a time

### Issue: Unit conversion errors
**Solution**: Always convert through base unit (g for weight, ml for volume)

### Issue: Shopping list duplicates
**Solution**: Aggregate by ingredient_id before creating items

### Issue: Recipe scaling precision
**Solution**: Round to 2 decimal places for display

## Development Tips

1. **Start with database**: Get schema working first
2. **Test API routes**: Use Postman or curl before building UI
3. **Build incrementally**: One feature at a time
4. **Use TypeScript**: Catch errors early
5. **Add sample data**: Makes testing easier
6. **Console log liberally**: Debug as you go
7. **Commit often**: Small, focused commits

## Next Steps After Planning

1. Review this plan with the user
2. Get approval on architecture
3. Switch to Code mode
4. Begin implementation following the todo list
5. Test each feature as it's built
6. Iterate based on feedback