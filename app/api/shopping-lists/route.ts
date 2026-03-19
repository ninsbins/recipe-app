import { NextRequest, NextResponse } from 'next/server';
import {
  getAllShoppingLists,
  createShoppingList,
  deleteShoppingList,
  getShoppingListById,
  markShoppingListCompleted,
  addShoppingListItem,
  updateShoppingListItemChecked,
} from '@/lib/db';

/**
 * GET /api/shopping-lists
 * Get all shopping lists
 */
export async function GET(request: NextRequest) {
  try {
    const lists = getAllShoppingLists();
    return NextResponse.json({ data: lists }, { status: 200 });
  } catch (error) {
    console.error('Error fetching shopping lists:', error);
    return NextResponse.json(
      { error: 'Failed to fetch shopping lists' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/shopping-lists
 * Create a new shopping list
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    if (!body.name) {
      return NextResponse.json(
        { error: 'Shopping list name is required' },
        { status: 400 }
      );
    }
    
    const list = createShoppingList(body.name);
    
    // Add items if provided
    if (body.items && Array.isArray(body.items)) {
      for (const item of body.items) {
        if (item.ingredient_id && item.quantity && item.unit) {
          addShoppingListItem(
            list.id,
            item.ingredient_id,
            item.quantity,
            item.unit
          );
        }
      }
      
      // Fetch the complete list with items
      const completeList = getShoppingListById(list.id);
      return NextResponse.json({ data: completeList }, { status: 201 });
    }
    
    return NextResponse.json({ data: list }, { status: 201 });
  } catch (error) {
    console.error('Error creating shopping list:', error);
    return NextResponse.json(
      { error: 'Failed to create shopping list' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/shopping-lists
 * Delete a shopping list
 */
export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { error: 'Shopping list ID is required' },
        { status: 400 }
      );
    }
    
    const success = deleteShoppingList(parseInt(id));
    
    if (!success) {
      return NextResponse.json(
        { error: 'Shopping list not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(
      { message: 'Shopping list deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting shopping list:', error);
    return NextResponse.json(
      { error: 'Failed to delete shopping list' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/shopping-lists
 * Update shopping list (mark as completed or update item checked status)
 */
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Update list completion status
    if (body.id && body.completed !== undefined) {
      const success = markShoppingListCompleted(body.id, body.completed);
      
      if (!success) {
        return NextResponse.json(
          { error: 'Shopping list not found' },
          { status: 404 }
        );
      }
      
      const list = getShoppingListById(body.id);
      return NextResponse.json({ data: list }, { status: 200 });
    }
    
    // Update item checked status
    if (body.item_id && body.checked !== undefined) {
      const success = updateShoppingListItemChecked(body.item_id, body.checked);
      
      if (!success) {
        return NextResponse.json(
          { error: 'Shopping list item not found' },
          { status: 404 }
        );
      }
      
      return NextResponse.json(
        { message: 'Item updated successfully' },
        { status: 200 }
      );
    }
    
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error updating shopping list:', error);
    return NextResponse.json(
      { error: 'Failed to update shopping list' },
      { status: 500 }
    );
  }
}

// Made with Bob
