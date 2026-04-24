'use client';

import React from 'react';
import { Lightbulb } from 'lucide-react';

interface ExplanationTabProps {
  explanation: string;
  isLoading?: boolean;
}

export default function ExplanationTab({ explanation, isLoading }: ExplanationTabProps) {
  if (isLoading) {
    return (
      <div className="p-5 space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="skeleton h-4 rounded"
            style={{ width: `${70 + Math.random() * 25}%` }}
          />
        ))}
      </div>
    );
  }

  if (!explanation) {
    return (
      <div className="flex items-center justify-center h-32 text-text-tertiary text-sm">
        Query explanation will appear here
      </div>
    );
  }

  return (
    <div className="p-5 animate-fade-in">
      <div className="flex items-start gap-3 p-4 rounded-xl bg-accent-muted border border-accent/10">
        <div className="mt-0.5 p-1.5 rounded-lg bg-accent/15">
          <Lightbulb size={16} className="text-accent-light" />
        </div>
        <div className="flex-1">
          <h4 className="text-sm font-semibold text-text-primary mb-2">
            Query Explanation
          </h4>
          <p className="text-sm text-text-secondary leading-relaxed">
            {explanation}
          </p>
        </div>
      </div>
    </div>
  );
}
