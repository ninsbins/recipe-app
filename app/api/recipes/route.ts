import { NextRequest, NextResponse } from 'next/server';
import { getAllRecipes, createRecipe } from '@/lib/db';
import type { RecipeFilters } from '@/types';

/**
 * GET /api/recipes
 * Get all recipes with optional filters
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    
    const filters: RecipeFilters = {
      search: searchParams.get('search') || undefined,
      categories: searchParams.get('categories')?.split(',').map(Number).filter(Boolean) || undefined,
      tags: searchParams.get('tags')?.split(',').map(Number).filter(Boolean) || undefined,
      sortBy: (searchParams.get('sortBy') as any) || 'created_at',
      sortOrder: (searchParams.get('sortOrder') as any) || 'desc',
    };
    
    const recipes = getAllRecipes(filters);
    
    return NextResponse.json({ data: recipes }, { status: 200 });
  } catch (error) {
    console.error('Error fetching recipes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch recipes' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/recipes
 * Create a new recipe
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    if (!body.name || !body.instructions) {
      return NextResponse.json(
        { error: 'Name and instructions are required' },
        { status: 400 }
      );
    }
    
    // Transform the data to match database structure
    const recipeData = {
      name: body.name,
      description: body.description || null,
      instructions: body.instructions,
      prep_time: body.prep_time || null,
      cook_time: body.cook_time || null,
      servings: body.servings || 4,
      image_url: body.image_url || null,
      categories: body.categories || [],
      tags: body.tags || [],
      ingredients: body.ingredients || [],
    };
    
    const recipe = createRecipe(recipeData);
    
    return NextResponse.json({ data: recipe }, { status: 201 });
  } catch (error) {
    console.error('Error creating recipe:', error);
    return NextResponse.json(
      { error: 'Failed to create recipe' },
      { status: 500 }
    );
  }
}

// Made with Bob
