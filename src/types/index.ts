// ============================================================
// NL-to-SQL Generator — Shared TypeScript Types
// ============================================================

/** A single message in the chat conversation */
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sql?: string;
  results?: QueryResult;
  explanation?: string;
  error?: string;
  timestamp: number;
  isLoading?: boolean;
}

/** Structured query result returned from DB execution */
export interface QueryResult {
  columns: string[];
  rows: Record<string, unknown>[];
  rowCount: number;
  executionTime: number;
}

/** A conversation session */
export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

/** Database table schema info */
export interface TableSchema {
  name: string;
  columns: ColumnSchema[];
}

/** Database column schema info */
export interface ColumnSchema {
  name: string;
  type: string;
  nullable: boolean;
  primaryKey: boolean;
  foreignKey?: {
    table: string;
    column: string;
  };
}

/** Full database schema */
export interface DatabaseSchema {
  tables: TableSchema[];
}

/** API request for /api/query */
export interface QueryRequest {
  question: string;
  conversationHistory: { role: string; content: string }[];
}

/** API response from /api/query */
export interface QueryResponse {
  sql: string;
  results: QueryResult | null;
  explanation: string;
  error?: string;
}

/** AI-generated SQL response */
export interface AIResponse {
  sql: string;
  explanation: string;
}

/** Query validation result */
export interface ValidationResult {
  valid: boolean;
  reason?: string;
  sanitizedQuery?: string;
}

/** History item for sidebar */
export interface HistoryItem {
  id: string;
  question: string;
  sql: string;
  timestamp: number;
}
