import React from 'react';
import { ChevronDown, ChevronRight, Table2 } from 'lucide-react';
import type { TableSchema } from '@/types';

export default function SchemaTableItem({
  table,
  expanded,
  onToggle,
}: {
  table: TableSchema;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <div>
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs
          text-text-secondary hover:bg-bg-tertiary hover:text-text-primary
          transition-all cursor-pointer"
      >
        {expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
        <Table2 size={12} className="text-accent/60" />
        <span className="font-medium">{table.name}</span>
        <span className="text-text-tertiary ml-auto text-[10px]">
          {table.columns.length} cols
        </span>
      </button>
      {expanded && (
        <div className="ml-7 mb-1 space-y-0.5 animate-fade-in">
          {table.columns.map((col) => (
            <div
              key={col.name}
              className="flex items-center gap-2 px-2 py-1 text-[11px] text-text-tertiary"
            >
              <span className={`w-1 h-1 rounded-full ${col.primaryKey ? 'bg-warning' : col.foreignKey ? 'bg-accent' : 'bg-text-tertiary/40'}`} />
              <span className="text-text-secondary">{col.name}</span>
              <span className="ml-auto font-mono text-[10px] opacity-60">{col.type}</span>
              {col.primaryKey && <span className="text-[9px] text-warning font-bold">PK</span>}
              {col.foreignKey && <span className="text-[9px] text-accent font-bold">FK</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
