import React from 'react';
import { Sparkles } from 'lucide-react';

export default function EmptyState({ onExampleClick }: { onExampleClick: (q: string) => void }) {
  const examples = [
    'Show all users from India',
    'Top 5 products by price',
    'Total revenue by country',
    'Orders from the last 30 days with user names',
  ];

  return (
    <div className="flex flex-col items-center justify-center h-full px-4">
      <div className="max-w-md text-center">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-accent/20 to-accent-light/10
          flex items-center justify-center mb-6 border border-accent/10">
          <Sparkles size={28} className="text-accent-light" />
        </div>
        <h2 className="text-2xl font-bold text-text-primary mb-2 tracking-tight">
          What would you like to know?
        </h2>
        <p className="text-sm text-text-secondary mb-8 leading-relaxed">
          Ask questions about your database in plain English. I&apos;ll convert them to SQL,
          run them safely, and show you the results.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {examples.map((q) => (
            <button
              key={q}
              onClick={() => onExampleClick(q)}
              className="text-left px-4 py-3 rounded-xl text-sm text-text-secondary
                bg-bg-tertiary/50 border border-border
                hover:bg-bg-tertiary hover:text-text-primary hover:border-border-hover
                transition-all duration-200 cursor-pointer group"
            >
              <span className="text-accent/60 mr-1.5 group-hover:text-accent transition-colors">→</span>
              {q}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
