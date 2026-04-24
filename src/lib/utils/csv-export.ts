// ============================================================
// CSV Export Utility
// ============================================================

export function generateCSV(
  columns: string[],
  rows: Record<string, unknown>[]
): string {
  const header = columns.map(escapeCSV).join(',');
  const dataRows = rows.map((row) =>
    columns.map((col) => escapeCSV(String(row[col] ?? ''))).join(',')
  );
  return [header, ...dataRows].join('\n');
}

function escapeCSV(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
