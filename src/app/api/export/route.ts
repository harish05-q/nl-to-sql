// ============================================================
// POST /api/export — Export results as CSV
// ============================================================
import { NextRequest, NextResponse } from 'next/server';
import { generateCSV } from '@/lib/utils/csv-export';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { columns, rows } = body;

    if (!columns?.length || !rows?.length) {
      return NextResponse.json(
        { error: 'No data to export' },
        { status: 400 }
      );
    }

    const csv = generateCSV(columns, rows);

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="query-results.csv"',
      },
    });
  } catch (error) {
    console.error('Export API error:', error);
    return NextResponse.json(
      { error: 'Failed to export data' },
      { status: 500 }
    );
  }
}
