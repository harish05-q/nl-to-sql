// ============================================================
// GET /api/schema — Return database schema
// ============================================================
import { NextResponse } from 'next/server';
import { getDatabaseSchema } from '@/lib/db/schema';

export async function GET() {
  try {
    const schema = getDatabaseSchema();
    return NextResponse.json(schema);
  } catch (error) {
    console.error('Schema API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch database schema' },
      { status: 500 }
    );
  }
}
