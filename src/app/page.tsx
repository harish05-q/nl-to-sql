'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Send,
  Plus,
  Database,
  ChevronDown,
  ChevronRight,
  MessageSquare,
  Trash2,
  Code2,
  Table2,
  Lightbulb,
  Sparkles,
  AlertCircle,
  Loader2,
  PanelRightOpen,
  PanelRightClose,
  Zap,
} from 'lucide-react';
import SqlDisplay from '@/components/results/SqlDisplay';
import ResultsTable from '@/components/results/ResultsTable';
import ExplanationTab from '@/components/results/ExplanationTab';
import CopyButton from '@/components/ui/CopyButton';
import TypingIndicator from '@/components/chat/TypingIndicator';
import type { ChatMessage, QueryResult, DatabaseSchema, TableSchema } from '@/types';

// ============================================================
// Main Application Page
// ============================================================

export default function Home() {
  // ---- STATE ----
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [schema, setSchema] = useState<DatabaseSchema | null>(null);
  const [schemaExpanded, setSchemaExpanded] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<'sql' | 'results' | 'explain'>('sql');
  const [selectedMessage, setSelectedMessage] = useState<ChatMessage | null>(null);
  const [conversations, setConversations] = useState<{ id: string; title: string; messages: ChatMessage[] }[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string>(generateId());
  const [showDetailPanel, setShowDetailPanel] = useState(true);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // ---- FETCH SCHEMA ----
  useEffect(() => {
    fetch('/api/schema')
      .then((r) => r.json())
      .then((data) => setSchema(data))
      .catch(console.error);
  }, []);

  // ---- AUTO SCROLL ----
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // ---- AUTO-SELECT LATEST AI MESSAGE ----
  useEffect(() => {
    const lastAI = [...messages].reverse().find((m) => m.role === 'assistant' && m.sql);
    if (lastAI) setSelectedMessage(lastAI);
  }, [messages]);

  // ---- SEND QUERY ----
  const handleSend = useCallback(async () => {
    const question = input.trim();
    if (!question || isLoading) return;

    setInput('');
    const userMsg: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: question,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      // Build conversation history for context
      const history = messages
        .filter((m) => !m.isLoading)
        .map((m) => ({
          role: m.role,
          content: m.role === 'assistant' ? (m.sql || m.content) : m.content,
        }));

      const res = await fetch('/api/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-session-id': activeConversationId,
        },
        body: JSON.stringify({
          question,
          conversationHistory: history.slice(-10), // Last 10 messages for context
        }),
      });

      const data = await res.json();

      const aiMsg: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: data.error
          ? `⚠️ ${data.error}`
          : `Generated SQL query for: "${question}"`,
        sql: data.sql || '',
        results: data.results || null,
        explanation: data.explanation || '',
        error: data.error,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, aiMsg]);
      setActiveTab('sql');

      // Save conversation
      setConversations((prev) => {
        const existing = prev.find((c) => c.id === activeConversationId);
        if (existing) {
          return prev.map((c) =>
            c.id === activeConversationId
              ? { ...c, messages: [...messages, userMsg, aiMsg], title: messages.length === 0 ? question.slice(0, 40) : c.title }
              : c
          );
        }
        return [
          { id: activeConversationId, title: question.slice(0, 40), messages: [userMsg, aiMsg] },
          ...prev,
        ];
      });
    } catch (err) {
      const errorMsg: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: `❌ Failed to process query: ${err instanceof Error ? err.message : 'Unknown error'}`,
        error: err instanceof Error ? err.message : 'Unknown error',
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, messages, activeConversationId]);

  // ---- KEYBOARD SHORTCUT ----
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSend();
    }
  };

  // ---- NEW CONVERSATION ----
  const handleNewChat = () => {
    setMessages([]);
    setSelectedMessage(null);
    setActiveConversationId(generateId());
    inputRef.current?.focus();
  };

  // ---- LOAD CONVERSATION ----
  const handleLoadConversation = (convId: string) => {
    const conv = conversations.find((c) => c.id === convId);
    if (conv) {
      setMessages(conv.messages);
      setActiveConversationId(convId);
    }
  };

  // ---- DELETE CONVERSATION ----
  const handleDeleteConversation = (convId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setConversations((prev) => prev.filter((c) => c.id !== convId));
    if (convId === activeConversationId) {
      handleNewChat();
    }
  };

  // ---- TOGGLE SCHEMA TABLE ----
  const toggleSchemaTable = (tableName: string) => {
    setSchemaExpanded((prev) => ({ ...prev, [tableName]: !prev[tableName] }));
  };

  // ---- SELECTED MESSAGE DATA ----
  const currentSQL = selectedMessage?.sql || '';
  const currentResults = selectedMessage?.results || null;
  const currentExplanation = selectedMessage?.explanation || '';

  // ---- RENDER ----
  return (
    <div className="h-screen flex overflow-hidden">
      {/* ==================== LEFT SIDEBAR ==================== */}
      <aside className="w-[280px] flex-shrink-0 glass-panel flex flex-col border-r border-border">
        {/* Logo */}
        <div className="p-5 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-gradient-to-br from-accent to-accent-light">
              <Zap size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-text-primary">
                QueryMind
              </h1>
              <p className="text-[10px] text-text-tertiary font-medium tracking-widest uppercase">
                NL → SQL
              </p>
            </div>
          </div>
        </div>

        {/* New Chat Button */}
        <div className="p-3">
          <button
            onClick={handleNewChat}
            className="w-full flex items-center gap-2 px-3 py-2.5 text-sm font-medium rounded-lg
              bg-accent/10 text-accent-light border border-accent/20
              hover:bg-accent/20 hover:border-accent/30
              transition-all duration-200 cursor-pointer"
          >
            <Plus size={16} />
            New Conversation
          </button>
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto px-3 pb-2">
          {conversations.length > 0 && (
            <div className="mb-3">
              <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold px-2 mb-2">
                Recent
              </p>
              <div className="space-y-0.5">
                {conversations.map((conv) => (
                  <div
                    key={conv.id}
                    onClick={() => handleLoadConversation(conv.id)}
                    className={`group flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm cursor-pointer
                      transition-all duration-150
                      ${conv.id === activeConversationId
                        ? 'bg-accent-muted text-accent-light border border-accent/10'
                        : 'text-text-secondary hover:bg-bg-tertiary hover:text-text-primary border border-transparent'
                      }`}
                  >
                    <MessageSquare size={14} className="flex-shrink-0 opacity-50" />
                    <span className="flex-1 truncate text-[13px]">{conv.title}</span>
                    <button
                      onClick={(e) => handleDeleteConversation(conv.id, e)}
                      className="opacity-0 group-hover:opacity-60 hover:!opacity-100 transition-opacity p-0.5 cursor-pointer"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Schema Viewer */}
        <div className="border-t border-border">
          <div className="p-3">
            <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold px-2 mb-2 flex items-center gap-1.5">
              <Database size={11} />
              Database Schema
            </p>
            {schema?.tables ? (
              <div className="space-y-0.5 max-h-[200px] overflow-y-auto">
                {schema.tables.map((table) => (
                  <SchemaTableItem
                    key={table.name}
                    table={table}
                    expanded={!!schemaExpanded[table.name]}
                    onToggle={() => toggleSchemaTable(table.name)}
                  />
                ))}
              </div>
            ) : (
              <div className="px-2 py-3">
                <div className="skeleton h-4 w-3/4 rounded mb-2" />
                <div className="skeleton h-4 w-1/2 rounded mb-2" />
                <div className="skeleton h-4 w-2/3 rounded" />
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* ==================== MAIN CHAT PANEL ==================== */}
      <main className="flex-1 flex flex-col min-w-0 bg-bg-primary">
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-3.5 border-b border-border bg-bg-secondary/50 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-accent" />
            <span className="text-sm font-medium text-text-primary">
              {messages.length === 0 ? 'Start a conversation' : 'Chat'}
            </span>
            {messages.length > 0 && (
              <span className="text-xs text-text-tertiary bg-bg-tertiary px-2 py-0.5 rounded-full">
                {messages.filter((m) => m.role === 'user').length} queries
              </span>
            )}
          </div>
          <button
            onClick={() => setShowDetailPanel(!showDetailPanel)}
            className="p-1.5 rounded-md text-text-secondary hover:text-text-primary
              hover:bg-bg-tertiary transition-all cursor-pointer"
            title={showDetailPanel ? 'Hide detail panel' : 'Show detail panel'}
          >
            {showDetailPanel ? <PanelRightClose size={18} /> : <PanelRightOpen size={18} />}
          </button>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <EmptyState onExampleClick={(q) => { setInput(q); inputRef.current?.focus(); }} />
          ) : (
            <div className="max-w-3xl mx-auto py-6 px-4 space-y-1">
              {messages.map((msg) => (
                <MessageBubble
                  key={msg.id}
                  message={msg}
                  isSelected={selectedMessage?.id === msg.id}
                  onSelect={() => msg.sql && setSelectedMessage(msg)}
                />
              ))}
              {isLoading && <TypingIndicator />}
              <div ref={chatEndRef} />
            </div>
          )}
        </div>

        {/* Input */}
        <div className="border-t border-border bg-bg-secondary/30 backdrop-blur-sm px-4 py-4">
          <div className="max-w-3xl mx-auto">
            <div className={`relative flex items-end rounded-xl border transition-all duration-200
              ${input ? 'border-accent/40 shadow-[0_0_0_1px_rgba(108,99,255,0.15)]' : 'border-border hover:border-border-hover'}
              bg-bg-tertiary`}
            >
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask a question about your data..."
                rows={1}
                className="flex-1 bg-transparent text-text-primary text-sm px-4 py-3.5 resize-none
                  placeholder:text-text-tertiary focus:outline-none min-h-[48px] max-h-[120px]"
                style={{ fieldSizing: 'content' } as React.CSSProperties}
                disabled={isLoading}
              />
              <div className="flex items-center gap-2 px-3 pb-3">
                <span className="text-[10px] text-text-tertiary hidden sm:block">
                  Ctrl+Enter
                </span>
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                  className={`p-2 rounded-lg transition-all duration-200 cursor-pointer
                    ${input.trim() && !isLoading
                      ? 'bg-accent text-white hover:bg-accent-light animate-pulse-glow'
                      : 'bg-bg-quaternary text-text-tertiary cursor-not-allowed'
                    }`}
                >
                  {isLoading ? (
                    <Loader2 size={16} className="animate-spin-slow" />
                  ) : (
                    <Send size={16} />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ==================== RIGHT DETAIL PANEL ==================== */}
      {showDetailPanel && (
        <aside className="w-[420px] flex-shrink-0 glass-panel border-l border-border flex flex-col animate-fade-in">
          {/* Tabs */}
          <div className="flex border-b border-border">
            {[
              { key: 'sql' as const, label: 'SQL', icon: Code2 },
              { key: 'results' as const, label: 'Results', icon: Table2 },
              { key: 'explain' as const, label: 'Explain', icon: Lightbulb },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex-1 flex items-center justify-center gap-1.5 px-4 py-3 text-xs font-semibold
                  uppercase tracking-wider transition-all duration-200 cursor-pointer border-b-2
                  ${activeTab === key
                    ? 'text-accent-light border-accent bg-accent-muted'
                    : 'text-text-tertiary border-transparent hover:text-text-secondary hover:bg-bg-tertiary/50'
                  }`}
              >
                <Icon size={14} />
                {label}
                {key === 'results' && currentResults && (
                  <span className="text-[10px] bg-accent/20 text-accent-light px-1.5 py-0.5 rounded-full font-bold">
                    {currentResults.rowCount}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto">
            {activeTab === 'sql' && (
              <div className="animate-fade-in">
                <SqlDisplay sql={currentSQL} isLoading={isLoading} />
                {currentSQL && !isLoading && (
                  <div className="px-4 pb-4 flex gap-2">
                    <CopyButton text={currentSQL} />
                  </div>
                )}
              </div>
            )}
            {activeTab === 'results' && (
              <div className="animate-fade-in h-full">
                <ResultsTable results={currentResults} isLoading={isLoading} />
              </div>
            )}
            {activeTab === 'explain' && (
              <div className="animate-fade-in">
                <ExplanationTab explanation={currentExplanation} isLoading={isLoading} />
              </div>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}

// ============================================================
// Sub-components
// ============================================================

function EmptyState({ onExampleClick }: { onExampleClick: (q: string) => void }) {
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

function MessageBubble({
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

function SchemaTableItem({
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

// ============================================================
// Helpers
// ============================================================
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
