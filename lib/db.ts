import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import type {
  Recipe,
  Ingredient,
  RecipeIngredient,
  InventoryItem,
  ShoppingList,
  ShoppingListItem,
  Category,
  Tag,
  RecipeFilters,
} from '@/types';

const DB_PATH = path.join(process.cwd(), 'database', 'recipes.db');
const SCHEMA_PATH = path.join(process.cwd(), 'database', 'schema.sql');
const SEED_PATH = path.join(process.cwd(), 'database', 'seed.sql');

let db: Database.Database | null = null;

/**
 * Get database connection (singleton pattern)
 */
export function getDb(): Database.Database {
  if (!db) {
    // Ensure database directory exists
    const dbDir = path.dirname(DB_PATH);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    db = new Database(DB_PATH);
    db.pragma('foreign_keys = ON');
    db.pragma('journal_mode = WAL');
  }
  return db;
}

/**
 * Initialize database with schema and seed data
 */
export function initializeDatabase(): void {
  const database = getDb();
  
  // Check if database is already initialized
  const tables = database.prepare(
    "SELECT name FROM sqlite_master WHERE type='table' AND name='recipes'"
  ).get();

  if (!tables) {
    console.log('Initializing database...');
    
    // Read and execute schema
    const schema = fs.readFileSync(SCHEMA_PATH, 'utf-8');
    database.exec(schema);
    
    // Read and execute seed data
    const seed = fs.readFileSync(SEED_PATH, 'utf-8');
    database.exec(seed);
    
    console.log('Database initialized successfully!');
  }
}

/**
 * Close database connection
 */
export function closeDb(): void {
  if (db) {
    db.close();
    db = null;
  }
}

// ============================================================================
// RECIPE QUERIES
// ============================================================================

/**
 * Get all recipes with optional filters
 */
export function getAllRecipes(filters?: RecipeFilters): Recipe[] {
  const database = getDb();
  
  let query = `
    SELECT DISTINCT r.* 
    FROM recipes r
    LEFT JOIN recipe_categories rc ON r.id = rc.recipe_id
    LEFT JOIN recipe_tags rt ON r.id = rt.recipe_id
    WHERE 1=1
  `;
  
  const params: any[] = [];
  
  if (filters?.search) {
    query += ` AND (r.name LIKE ? OR r.description LIKE ?)`;
    params.push(`%${filters.search}%`, `%${filters.search}%`);
  }
  
  if (filters?.categories && filters.categories.length > 0) {
    query += ` AND rc.category_id IN (${filters.categories.map(() => '?').join(',')})`;
    params.push(...filters.categories);
  }
  
  if (filters?.tags && filters.tags.length > 0) {
    query += ` AND rt.tag_id IN (${filters.tags.map(() => '?').join(',')})`;
    params.push(...filters.tags);
  }
  
  // Add sorting
  const sortBy = filters?.sortBy || 'created_at';
  const sortOrder = filters?.sortOrder || 'desc';
  query += ` ORDER BY r.${sortBy} ${sortOrder}`;
  
  const recipes = database.prepare(query).all(...params) as Recipe[];
  
  // Fetch related data for each recipe
  return recipes.map(recipe => ({
    ...recipe,
    categories: getRecipeCategories(recipe.id),
    tags: getRecipeTags(recipe.id),
    ingredients: getRecipeIngredients(recipe.id),
  }));
}

/**
 * Get recipe by ID
 */
export function getRecipeById(id: number): Recipe | null {
  const database = getDb();
  const recipe = database.prepare('SELECT * FROM recipes WHERE id = ?').get(id) as Recipe | undefined;
  
  if (!recipe) return null;
  
  return {
    ...recipe,
    categories: getRecipeCategories(id),
    tags: getRecipeTags(id),
    ingredients: getRecipeIngredients(id),
  };
}

/**
 * Create a new recipe
 */
export function createRecipe(recipe: Omit<Recipe, 'id' | 'created_at' | 'updated_at'>): Recipe {
  const database = getDb();
  
  const result = database.prepare(`
    INSERT INTO recipes (name, description, instructions, prep_time, cook_time, servings, image_url)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    recipe.name,
    recipe.description,
    recipe.instructions,
    recipe.prep_time,
    recipe.cook_time,
    recipe.servings,
    recipe.image_url
  );
  
  const recipeId = result.lastInsertRowid as number;
  
  // Add categories
  if (recipe.categories && recipe.categories.length > 0) {
    const stmt = database.prepare('INSERT INTO recipe_categories (recipe_id, category_id) VALUES (?, ?)');
    for (const category of recipe.categories) {
      stmt.run(recipeId, category.id);
    }
  }
  
  // Add tags
  if (recipe.tags && recipe.tags.length > 0) {
    const stmt = database.prepare('INSERT INTO recipe_tags (recipe_id, tag_id) VALUES (?, ?)');
    for (const tag of recipe.tags) {
      stmt.run(recipeId, tag.id);
    }
  }
  
  // Add ingredients
  if (recipe.ingredients && recipe.ingredients.length > 0) {
    const stmt = database.prepare(`
      INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit, notes)
      VALUES (?, ?, ?, ?, ?)
    `);
    for (const ing of recipe.ingredients) {
      stmt.run(recipeId, ing.ingredient_id, ing.quantity, ing.unit, ing.notes);
    }
  }
  
  return getRecipeById(recipeId)!;
}

/**
 * Update a recipe
 */
export function updateRecipe(id: number, recipe: Partial<Recipe>): Recipe | null {
  const database = getDb();
  
  database.prepare(`
    UPDATE recipes 
    SET name = COALESCE(?, name),
        description = COALESCE(?, description),
        instructions = COALESCE(?, instructions),
        prep_time = COALESCE(?, prep_time),
        cook_time = COALESCE(?, cook_time),
        servings = COALESCE(?, servings),
        image_url = COALESCE(?, image_url),
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    recipe.name,
    recipe.description,
    recipe.instructions,
    recipe.prep_time,
    recipe.cook_time,
    recipe.servings,
    recipe.image_url,
    id
  );
  
  // Update categories if provided
  if (recipe.categories) {
    database.prepare('DELETE FROM recipe_categories WHERE recipe_id = ?').run(id);
    const stmt = database.prepare('INSERT INTO recipe_categories (recipe_id, category_id) VALUES (?, ?)');
    for (const category of recipe.categories) {
      stmt.run(id, category.id);
    }
  }
  
  // Update tags if provided
  if (recipe.tags) {
    database.prepare('DELETE FROM recipe_tags WHERE recipe_id = ?').run(id);
    const stmt = database.prepare('INSERT INTO recipe_tags (recipe_id, tag_id) VALUES (?, ?)');
    for (const tag of recipe.tags) {
      stmt.run(id, tag.id);
    }
  }
  
  // Update ingredients if provided
  if (recipe.ingredients) {
    database.prepare('DELETE FROM recipe_ingredients WHERE recipe_id = ?').run(id);
    const stmt = database.prepare(`
      INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit, notes)
      VALUES (?, ?, ?, ?, ?)
    `);
    for (const ing of recipe.ingredients) {
      stmt.run(id, ing.ingredient_id, ing.quantity, ing.unit, ing.notes);
    }
  }
  
  return getRecipeById(id);
}

/**
 * Delete a recipe
 */
export function deleteRecipe(id: number): boolean {
  const database = getDb();
  const result = database.prepare('DELETE FROM recipes WHERE id = ?').run(id);
  return result.changes > 0;
}

/**
 * Get recipe categories
 */
function getRecipeCategories(recipeId: number): Category[] {
  const database = getDb();
  return database.prepare(`
    SELECT c.* FROM categories c
    JOIN recipe_categories rc ON c.id = rc.category_id
    WHERE rc.recipe_id = ?
  `).all(recipeId) as Category[];
}

/**
 * Get recipe tags
 */
function getRecipeTags(recipeId: number): Tag[] {
  const database = getDb();
  return database.prepare(`
    SELECT t.* FROM tags t
    JOIN recipe_tags rt ON t.id = rt.tag_id
    WHERE rt.recipe_id = ?
  `).all(recipeId) as Tag[];
}

/**
 * Get recipe ingredients
 */
export function getRecipeIngredients(recipeId: number): RecipeIngredient[] {
  const database = getDb();
  return database.prepare(`
    SELECT ri.*, i.name as ingredient_name, i.default_unit
    FROM recipe_ingredients ri
    JOIN ingredients i ON ri.ingredient_id = i.id
    WHERE ri.recipe_id = ?
  `).all(recipeId).map((row: any) => ({
    id: row.id,
    recipe_id: row.recipe_id,
    ingredient_id: row.ingredient_id,
    quantity: row.quantity,
    unit: row.unit,
    notes: row.notes,
    ingredient: {
      id: row.ingredient_id,
      name: row.ingredient_name,
      default_unit: row.default_unit,
      created_at: '',
    },
  })) as RecipeIngredient[];
}

// ============================================================================
// INGREDIENT QUERIES
// ============================================================================

/**
 * Get all ingredients
 */
export function getAllIngredients(): Ingredient[] {
  const database = getDb();
  return database.prepare('SELECT * FROM ingredients ORDER BY name').all() as Ingredient[];
}

/**
 * Get ingredient by ID
 */
export function getIngredientById(id: number): Ingredient | null {
  const database = getDb();
  return database.prepare('SELECT * FROM ingredients WHERE id = ?').get(id) as Ingredient | null;
}

/**
 * Create a new ingredient
 */
export function createIngredient(name: string, defaultUnit?: string): Ingredient {
  const database = getDb();
  const result = database.prepare(`
    INSERT INTO ingredients (name, default_unit) VALUES (?, ?)
  `).run(name, defaultUnit || null);
  
  return getIngredientById(result.lastInsertRowid as number)!;
}

/**
 * Search ingredients by name
 */
export function searchIngredients(query: string): Ingredient[] {
  const database = getDb();
  return database.prepare(`
    SELECT * FROM ingredients WHERE name LIKE ? ORDER BY name LIMIT 20
  `).all(`%${query}%`) as Ingredient[];
}

// ============================================================================
// INVENTORY QUERIES
// ============================================================================

/**
 * Get all inventory items
 */
export function getInventory(): InventoryItem[] {
  const database = getDb();
  return database.prepare(`
    SELECT inv.*, i.name as ingredient_name, i.default_unit
    FROM inventory inv
    JOIN ingredients i ON inv.ingredient_id = i.id
    ORDER BY i.name
  `).all().map((row: any) => ({
    id: row.id,
    ingredient_id: row.ingredient_id,
    quantity: row.quantity,
    unit: row.unit,
    last_updated: row.last_updated,
    ingredient: {
      id: row.ingredient_id,
      name: row.ingredient_name,
      default_unit: row.default_unit,
      created_at: '',
    },
  })) as InventoryItem[];
}

/**
 * Get inventory item by ingredient ID
 */
export function getInventoryByIngredientId(ingredientId: number): InventoryItem | null {
  const database = getDb();
  const row = database.prepare(`
    SELECT inv.*, i.name as ingredient_name, i.default_unit
    FROM inventory inv
    JOIN ingredients i ON inv.ingredient_id = i.id
    WHERE inv.ingredient_id = ?
  `).get(ingredientId) as any;
  
  if (!row) return null;
  
  return {
    id: row.id,
    ingredient_id: row.ingredient_id,
    quantity: row.quantity,
    unit: row.unit,
    last_updated: row.last_updated,
    ingredient: {
      id: row.ingredient_id,
      name: row.ingredient_name,
      default_unit: row.default_unit,
      created_at: '',
    },
  };
}

/**
 * Update or create inventory item
 */
export function upsertInventoryItem(ingredientId: number, quantity: number, unit: string): InventoryItem {
  const database = getDb();
  
  database.prepare(`
    INSERT INTO inventory (ingredient_id, quantity, unit, last_updated)
    VALUES (?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(ingredient_id) DO UPDATE SET
      quantity = excluded.quantity,
      unit = excluded.unit,
      last_updated = CURRENT_TIMESTAMP
  `).run(ingredientId, quantity, unit);
  
  return getInventoryByIngredientId(ingredientId)!;
}

/**
 * Delete inventory item
 */
export function deleteInventoryItem(ingredientId: number): boolean {
  const database = getDb();
  const result = database.prepare('DELETE FROM inventory WHERE ingredient_id = ?').run(ingredientId);
  return result.changes > 0;
}

// ============================================================================
// SHOPPING LIST QUERIES
// ============================================================================

/**
 * Get all shopping lists
 */
export function getAllShoppingLists(): ShoppingList[] {
  const database = getDb();
  const lists = database.prepare(`
    SELECT * FROM shopping_lists ORDER BY created_at DESC
  `).all() as ShoppingList[];
  
  return lists.map(list => ({
    ...list,
    completed: Boolean(list.completed),
    items: getShoppingListItems(list.id),
  }));
}

/**
 * Get shopping list by ID
 */
export function getShoppingListById(id: number): ShoppingList | null {
  const database = getDb();
  const list = database.prepare('SELECT * FROM shopping_lists WHERE id = ?').get(id) as ShoppingList | undefined;
  
  if (!list) return null;
  
  return {
    ...list,
    completed: Boolean(list.completed),
    items: getShoppingListItems(id),
  };
}

/**
 * Get shopping list items
 */
function getShoppingListItems(listId: number): ShoppingListItem[] {
  const database = getDb();
  return database.prepare(`
    SELECT sli.*, i.name as ingredient_name, i.default_unit
    FROM shopping_list_items sli
    JOIN ingredients i ON sli.ingredient_id = i.id
    WHERE sli.shopping_list_id = ?
    ORDER BY i.name
  `).all(listId).map((row: any) => ({
    id: row.id,
    shopping_list_id: row.shopping_list_id,
    ingredient_id: row.ingredient_id,
    quantity: row.quantity,
    unit: row.unit,
    checked: Boolean(row.checked),
    ingredient: {
      id: row.ingredient_id,
      name: row.ingredient_name,
      default_unit: row.default_unit,
      created_at: '',
    },
  })) as ShoppingListItem[];
}

/**
 * Create a new shopping list
 */
export function createShoppingList(name: string): ShoppingList {
  const database = getDb();
  const result = database.prepare(`
    INSERT INTO shopping_lists (name) VALUES (?)
  `).run(name);
  
  return getShoppingListById(result.lastInsertRowid as number)!;
}

/**
 * Add item to shopping list
 */
export function addShoppingListItem(
  listId: number,
  ingredientId: number,
  quantity: number,
  unit: string
): ShoppingListItem {
  const database = getDb();
  const result = database.prepare(`
    INSERT INTO shopping_list_items (shopping_list_id, ingredient_id, quantity, unit)
    VALUES (?, ?, ?, ?)
  `).run(listId, ingredientId, quantity, unit);
  
  const item = database.prepare(`
    SELECT sli.*, i.name as ingredient_name, i.default_unit
    FROM shopping_list_items sli
    JOIN ingredients i ON sli.ingredient_id = i.id
    WHERE sli.id = ?
  `).get(result.lastInsertRowid) as any;
  
  return {
    id: item.id,
    shopping_list_id: item.shopping_list_id,
    ingredient_id: item.ingredient_id,
    quantity: item.quantity,
    unit: item.unit,
    checked: Boolean(item.checked),
    ingredient: {
      id: item.ingredient_id,
      name: item.ingredient_name,
      default_unit: item.default_unit,
      created_at: '',
    },
  };
}

/**
 * Update shopping list item checked status
 */
export function updateShoppingListItemChecked(itemId: number, checked: boolean): boolean {
  const database = getDb();
  const result = database.prepare(`
    UPDATE shopping_list_items SET checked = ? WHERE id = ?
  `).run(checked ? 1 : 0, itemId);
  return result.changes > 0;
}

/**
 * Delete shopping list
 */
export function deleteShoppingList(id: number): boolean {
  const database = getDb();
  const result = database.prepare('DELETE FROM shopping_lists WHERE id = ?').run(id);
  return result.changes > 0;
}

/**
 * Mark shopping list as completed
 */
export function markShoppingListCompleted(id: number, completed: boolean): boolean {
  const database = getDb();
  const result = database.prepare(`
    UPDATE shopping_lists SET completed = ? WHERE id = ?
  `).run(completed ? 1 : 0, id);
  return result.changes > 0;
}

// ============================================================================
// CATEGORY AND TAG QUERIES
// ============================================================================

/**
 * Get all categories
 */
export function getAllCategories(): Category[] {
  const database = getDb();
  return database.prepare('SELECT * FROM categories ORDER BY name').all() as Category[];
}

/**
 * Get all tags
 */
export function getAllTags(): Tag[] {
  const database = getDb();
  return database.prepare('SELECT * FROM tags ORDER BY name').all() as Tag[];
}

/**
 * Create a new category
 */
export function createCategory(name: string): Category {
  const database = getDb();
  const result = database.prepare('INSERT INTO categories (name) VALUES (?)').run(name);
  return database.prepare('SELECT * FROM categories WHERE id = ?').get(result.lastInsertRowid) as Category;
}

/**
 * Create a new tag
 */
export function createTag(name: string): Tag {
  const database = getDb();
  const result = database.prepare('INSERT INTO tags (name) VALUES (?)').run(name);
  return database.prepare('SELECT * FROM tags WHERE id = ?').get(result.lastInsertRowid) as Tag;
}

// Initialize database on module load
initializeDatabase();

// Made with Bob
