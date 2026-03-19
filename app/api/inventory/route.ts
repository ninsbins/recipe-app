import { NextRequest, NextResponse } from 'next/server';
import { getInventory, upsertInventoryItem, deleteInventoryItem } from '@/lib/db';

/**
 * GET /api/inventory
 * Get all inventory items
 */
export async function GET(request: NextRequest) {
  try {
    const inventory = getInventory();
    return NextResponse.json({ data: inventory }, { status: 200 });
  } catch (error) {
    console.error('Error fetching inventory:', error);
    return NextResponse.json(
      { error: 'Failed to fetch inventory' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/inventory
 * Create or update an inventory item
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    if (!body.ingredient_id || body.quantity === undefined || !body.unit) {
      return NextResponse.json(
        { error: 'ingredient_id, quantity, and unit are required' },
        { status: 400 }
      );
    }
    
    const item = upsertInventoryItem(
      body.ingredient_id,
      body.quantity,
      body.unit
    );
    
    return NextResponse.json({ data: item }, { status: 200 });
  } catch (error) {
    console.error('Error updating inventory:', error);
    return NextResponse.json(
      { error: 'Failed to update inventory' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/inventory
 * Delete an inventory item by ingredient_id
 */
export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const ingredientId = searchParams.get('ingredient_id');
    
    if (!ingredientId) {
      return NextResponse.json(
        { error: 'ingredient_id is required' },
        { status: 400 }
      );
    }
    
    const success = deleteInventoryItem(parseInt(ingredientId));
    
    if (!success) {
      return NextResponse.json(
        { error: 'Inventory item not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(
      { message: 'Inventory item deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting inventory item:', error);
    return NextResponse.json(
      { error: 'Failed to delete inventory item' },
      { status: 500 }
    );
  }
}

// Made with Bob
