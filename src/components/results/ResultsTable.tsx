'use client';

import React, { useState } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown, Download } from 'lucide-react';
import type { QueryResult } from '@/types';

interface ResultsTableProps {
  results: QueryResult | null;
  isLoading?: boolean;
}

export default function ResultsTable({ results, isLoading }: ResultsTableProps) {
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  if (isLoading) {
    return (
      <div className="p-4 space-y-2">
        <div className="flex gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-9 flex-1 rounded" />
          ))}
        </div>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex gap-3">
            {Array.from({ length: 4 }).map((_, j) => (
              <div key={j} className="skeleton h-7 flex-1 rounded" />
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (!results || results.rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-32 text-text-tertiary text-sm gap-2">
        <p>No results to display</p>
        <p className="text-xs">Ask a question to see query results here</p>
      </div>
    );
  }

  const handleSort = (col: string) => {
    if (sortCol === col) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortCol(col);
      setSortDir('asc');
    }
  };

  const sortedRows = [...results.rows].sort((a, b) => {
    if (!sortCol) return 0;
    const aVal = a[sortCol];
    const bVal = b[sortCol];
    if (aVal == null && bVal == null) return 0;
    if (aVal == null) return 1;
    if (bVal == null) return -1;
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
    }
    const aStr = String(aVal);
    const bStr = String(bVal);
    return sortDir === 'asc' ? aStr.localeCompare(bStr) : bStr.localeCompare(aStr);
  });

  const handleExport = async () => {
    try {
      const res = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ columns: results.columns, rows: results.rows }),
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'query-results.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed:', err);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-border">
        <span className="text-xs text-text-secondary">
          {results.rowCount} row{results.rowCount !== 1 ? 's' : ''}
          {results.executionTime != null && (
            <span className="ml-2 text-text-tertiary">
              · {results.executionTime}ms
            </span>
          )}
        </span>
        <button
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md
            bg-bg-tertiary text-text-secondary border border-border
            hover:bg-bg-quaternary hover:text-text-primary hover:border-border-hover
            transition-all duration-200 cursor-pointer"
        >
          <Download size={12} />
          Export CSV
        </button>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10">
            <tr className="bg-bg-tertiary/80 backdrop-blur-sm">
              {results.columns.map((col) => (
                <th
                  key={col}
                  onClick={() => handleSort(col)}
                  className="text-left px-4 py-2.5 text-xs font-semibold text-text-secondary uppercase tracking-wider
                    cursor-pointer hover:text-text-primary transition-colors select-none whitespace-nowrap"
                >
                  <span className="inline-flex items-center gap-1">
                    {col}
                    {sortCol === col ? (
                      sortDir === 'asc' ? <ArrowUp size={11} /> : <ArrowDown size={11} />
                    ) : (
                      <ArrowUpDown size={11} className="opacity-30" />
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedRows.map((row, i) => (
              <tr
                key={i}
                className="border-b border-border/50 hover:bg-accent-muted transition-colors"
              >
                {results.columns.map((col) => (
                  <td
                    key={col}
                    className="px-4 py-2 text-text-primary whitespace-nowrap font-mono text-xs"
                  >
                    {row[col] == null ? (
                      <span className="text-text-tertiary italic">NULL</span>
                    ) : (
                      String(row[col])
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
