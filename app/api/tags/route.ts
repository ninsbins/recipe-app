import { NextRequest, NextResponse } from 'next/server';
import { getAllTags, createTag } from '@/lib/db';

/**
 * GET /api/tags
 * Get all tags
 */
export async function GET(request: NextRequest) {
  try {
    const tags = getAllTags();
    return NextResponse.json({ data: tags }, { status: 200 });
  } catch (error) {
    console.error('Error fetching tags:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tags' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/tags
 * Create a new tag
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    if (!body.name) {
      return NextResponse.json(
        { error: 'Tag name is required' },
        { status: 400 }
      );
    }
    
    const tag = createTag(body.name);
    
    return NextResponse.json({ data: tag }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating tag:', error);
    
    if (error.message?.includes('UNIQUE constraint failed')) {
      return NextResponse.json(
        { error: 'Tag already exists' },
        { status: 409 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to create tag' },
      { status: 500 }
    );
  }
}

// Made with Bob
