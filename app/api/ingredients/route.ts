import { NextRequest, NextResponse } from 'next/server';
import { getAllIngredients, createIngredient, searchIngredients } from '@/lib/db';

/**
 * GET /api/ingredients
 * Get all ingredients or search by query
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q');
    
    let ingredients;
    if (query) {
      ingredients = searchIngredients(query);
    } else {
      ingredients = getAllIngredients();
    }
    
    return NextResponse.json({ data: ingredients }, { status: 200 });
  } catch (error) {
    console.error('Error fetching ingredients:', error);
    return NextResponse.json(
      { error: 'Failed to fetch ingredients' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/ingredients
 * Create a new ingredient
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    if (!body.name) {
      return NextResponse.json(
        { error: 'Ingredient name is required' },
        { status: 400 }
      );
    }
    
    const ingredient = createIngredient(body.name, body.default_unit);
    
    return NextResponse.json({ data: ingredient }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating ingredient:', error);
    
    // Handle unique constraint violation
    if (error.message?.includes('UNIQUE constraint failed')) {
      return NextResponse.json(
        { error: 'Ingredient already exists' },
        { status: 409 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to create ingredient' },
      { status: 500 }
    );
  }
}

// Made with Bob
