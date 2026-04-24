'use client';

import React from 'react';
import { Highlight, themes } from 'prism-react-renderer';
import CopyButton from '../ui/CopyButton';

interface SqlDisplayProps {
  sql: string;
  isLoading?: boolean;
}

export default function SqlDisplay({ sql, isLoading }: SqlDisplayProps) {
  if (isLoading) {
    return (
      <div className="space-y-2 p-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="skeleton h-4 rounded"
            style={{
              width: `${45 + Math.random() * 50}%`,
              marginLeft: i > 0 && i < 4 ? '16px' : '0',
            }}
          />
        ))}
      </div>
    );
  }

  if (!sql) {
    return (
      <div className="flex items-center justify-center h-32 text-text-tertiary text-sm">
        Generated SQL will appear here
      </div>
    );
  }

  return (
    <div className="relative group">
      <div className="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
        <CopyButton text={sql} />
      </div>
      <Highlight theme={themes.nightOwl} code={sql} language="sql">
        {({ style, tokens, getLineProps, getTokenProps }) => (
          <pre
            className="code-block overflow-x-auto p-4 rounded-lg text-[13px]"
            style={{ ...style, background: 'transparent', margin: 0 }}
          >
            {tokens.map((line, i) => {
              const lineProps = getLineProps({ line });
              return (
                <div key={i} {...lineProps} className="flex">
                  <span className="select-none text-text-tertiary/50 w-8 text-right mr-4 text-xs leading-[1.7]">
                    {i + 1}
                  </span>
                  <span className="flex-1">
                    {line.map((token, key) => (
                      <span key={key} {...getTokenProps({ token })} />
                    ))}
                  </span>
                </div>
              );
            })}
          </pre>
        )}
      </Highlight>
    </div>
  );
}
