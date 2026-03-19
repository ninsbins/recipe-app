import { NextRequest, NextResponse } from 'next/server';
import {
  getRecipeById,
  getInventoryByIngredientId,
  createShoppingList,
  addShoppingListItem,
  getShoppingListById,
} from '@/lib/db';
import { convertUnit, areUnitsCompatible } from '@/lib/units';

/**
 * POST /api/shopping-lists/generate
 * Generate a shopping list from selected recipes
 * 
 * Request body:
 * {
 *   name: string,
 *   recipe_ids: number[],
 *   servings_multiplier?: { [recipe_id: number]: number }
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    if (!body.name || !body.recipe_ids || !Array.isArray(body.recipe_ids)) {
      return NextResponse.json(
        { error: 'name and recipe_ids array are required' },
        { status: 400 }
      );
    }
    
    // Get all recipes
    const recipes = body.recipe_ids
      .map((id: number) => getRecipeById(id))
      .filter(Boolean);
    
    if (recipes.length === 0) {
      return NextResponse.json(
        { error: 'No valid recipes found' },
        { status: 404 }
      );
    }
    
    // Aggregate ingredients from all recipes
    const ingredientMap = new Map<number, { quantity: number; unit: string; name: string }>();
    
    for (const recipe of recipes) {
      if (!recipe || !recipe.ingredients) continue;
      
      // Get servings multiplier for this recipe (default to 1)
      const multiplier = body.servings_multiplier?.[recipe.id] || 1;
      
      for (const recipeIng of recipe.ingredients) {
        const scaledQuantity = recipeIng.quantity * multiplier;
        
        if (ingredientMap.has(recipeIng.ingredient_id)) {
          // Ingredient already exists, add quantities
          const existing = ingredientMap.get(recipeIng.ingredient_id)!;
          
          // Try to convert to same unit
          if (areUnitsCompatible(recipeIng.unit, existing.unit)) {
            const converted = convertUnit(scaledQuantity, recipeIng.unit, existing.unit);
            if (converted !== null) {
              existing.quantity += converted;
            } else {
              // If conversion fails, keep in original unit (shouldn't happen for compatible units)
              existing.quantity += scaledQuantity;
            }
          } else {
            // Units not compatible, just add with original unit
            // In a real app, you might want to handle this differently
            existing.quantity += scaledQuantity;
          }
        } else {
          // New ingredient
          ingredientMap.set(recipeIng.ingredient_id, {
            quantity: scaledQuantity,
            unit: recipeIng.unit,
            name: recipeIng.ingredient?.name || '',
          });
        }
      }
    }
    
    // Check inventory and calculate what's needed
    const shoppingItems: Array<{
      ingredient_id: number;
      quantity: number;
      unit: string;
    }> = [];
    
    for (const [ingredientId, needed] of ingredientMap.entries()) {
      const inStock = getInventoryByIngredientId(ingredientId);
      
      if (!inStock) {
        // Not in inventory, need full amount
        shoppingItems.push({
          ingredient_id: ingredientId,
          quantity: Math.round(needed.quantity * 100) / 100,
          unit: needed.unit,
        });
      } else {
        // Check if we have enough
        let deficit = needed.quantity;
        
        if (areUnitsCompatible(needed.unit, inStock.unit)) {
          const availableInNeededUnit = convertUnit(
            inStock.quantity,
            inStock.unit,
            needed.unit
          );
          
          if (availableInNeededUnit !== null) {
            deficit = needed.quantity - availableInNeededUnit;
          }
        }
        
        // Only add to shopping list if we need more
        if (deficit > 0) {
          shoppingItems.push({
            ingredient_id: ingredientId,
            quantity: Math.round(deficit * 100) / 100,
            unit: needed.unit,
          });
        }
      }
    }
    
    // Create shopping list
    const list = createShoppingList(body.name);
    
    // Add items to shopping list
    for (const item of shoppingItems) {
      addShoppingListItem(
        list.id,
        item.ingredient_id,
        item.quantity,
        item.unit
      );
    }
    
    // Fetch complete list with items
    const completeList = getShoppingListById(list.id);
    
    return NextResponse.json(
      {
        data: completeList,
        message: `Shopping list created with ${shoppingItems.length} items`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error generating shopping list:', error);
    return NextResponse.json(
      { error: 'Failed to generate shopping list' },
      { status: 500 }
    );
  }
}

// Made with Bob
