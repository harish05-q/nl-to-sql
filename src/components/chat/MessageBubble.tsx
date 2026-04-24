import React from 'react';
import { AlertCircle, Code2, Table2 } from 'lucide-react';
import type { ChatMessage } from '@/types';

export default function MessageBubble({
  message,
  isSelected,
  onSelect,
}: {
  message: ChatMessage;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const isUser = message.role === 'user';

  return (
    <div
      className={`animate-fade-in-up flex ${isUser ? 'justify-end' : 'justify-start'}`}
      onClick={onSelect}
    >
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed transition-all duration-150
          ${isUser
            ? 'bg-accent text-white rounded-br-sm'
            : `${message.error ? 'bg-error/10 border border-error/20' : 'bg-bg-tertiary border border-border'} 
               text-text-primary rounded-bl-sm
               ${message.sql ? 'cursor-pointer hover:border-accent/30' : ''}
               ${isSelected ? 'border-accent/40 shadow-[0_0_12px_rgba(108,99,255,0.1)]' : ''}`
          }`}
      >
        {message.error && !isUser && (
          <div className="flex items-center gap-1.5 mb-1 text-error">
            <AlertCircle size={13} />
            <span className="text-xs font-medium">Error</span>
          </div>
        )}
        <p className="whitespace-pre-wrap">{message.content}</p>
        {message.sql && !isUser && (
          <div className="mt-2 pt-2 border-t border-border/50 flex items-center gap-2 text-xs text-text-tertiary">
            <Code2 size={12} />
            <span>SQL generated</span>
            {message.results && (
              <>
                <span>·</span>
                <Table2 size={12} />
                <span>{message.results.rowCount} rows</span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
