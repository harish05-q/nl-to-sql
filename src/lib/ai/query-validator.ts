// ============================================================
// SQL Query Validator — Safety Layer
// ============================================================
import type { ValidationResult, DatabaseSchema } from '@/types';

/** Dangerous SQL keywords that indicate data modification */
const DANGEROUS_KEYWORDS = [
  /\bDELETE\b/i,
  /\bDROP\b/i,
  /\bUPDATE\b/i,
  /\bINSERT\b/i,
  /\bALTER\b/i,
  /\bTRUNCATE\b/i,
  /\bCREATE\b/i,
  /\bREPLACE\b/i,
  /\bEXEC\b/i,
  /\bEXECUTE\b/i,
  /\bGRANT\b/i,
  /\bREVOKE\b/i,
  /\bATTACH\b/i,
  /\bDETACH\b/i,
];

/** Patterns that suggest SQL injection or malicious intent */
const INJECTION_PATTERNS = [
  /;\s*(DELETE|DROP|UPDATE|INSERT|ALTER|CREATE)/i,
  /--\s*$/m,                    // SQL line comments at end
  /\/\*[\s\S]*?\*\//,          // Block comments
  /;\s*\w/,                     // Multiple statements
  /UNION\s+ALL\s+SELECT.*FROM\s+sqlite_master/i,  // Schema extraction
];

export function validateQuery(
  sql: string,
  schema: DatabaseSchema
): ValidationResult {
  const trimmed = sql.trim();

  // 1. Must not be empty
  if (!trimmed) {
    return { valid: false, reason: 'Empty query' };
  }

  // 2. Must start with SELECT (or WITH for CTEs)
  if (!/^\s*(SELECT|WITH)\b/i.test(trimmed)) {
    return {
      valid: false,
      reason: 'Query must be a SELECT statement. Only read operations are allowed.',
    };
  }

  // 3. Check for dangerous keywords
  for (const pattern of DANGEROUS_KEYWORDS) {
    if (pattern.test(trimmed)) {
      const match = trimmed.match(pattern);
      return {
        valid: false,
        reason: `Dangerous keyword detected: "${match?.[0]}". Only SELECT queries are allowed.`,
      };
    }
  }

  // 4. Check for injection patterns
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        valid: false,
        reason: 'Potentially malicious SQL pattern detected.',
      };
    }
  }

  // 5. Validate referenced tables exist in schema
  const validTableNames = new Set(schema.tables.map((t) => t.name.toLowerCase()));
  const referencedTables = extractTableNames(trimmed);

  for (const table of referencedTables) {
    if (!validTableNames.has(table.toLowerCase())) {
      return {
        valid: false,
        reason: `Unknown table "${table}". Valid tables are: ${schema.tables.map((t) => t.name).join(', ')}`,
      };
    }
  }

  // 6. Ensure query has a LIMIT (add one if missing)
  let sanitized = trimmed;
  if (!/\bLIMIT\b/i.test(sanitized)) {
    sanitized = sanitized.replace(/;?\s*$/, '') + ' LIMIT 100';
  }

  // Remove trailing semicolons (prevent multi-statement)
  sanitized = sanitized.replace(/;\s*$/, '');

  return {
    valid: true,
    sanitizedQuery: sanitized,
  };
}

/** Extract table names from a SQL query (basic regex approach) */
function extractTableNames(sql: string): string[] {
  const tables = new Set<string>();

  // Match FROM and JOIN clauses
  const patterns = [
    /\bFROM\s+(\w+)/gi,
    /\bJOIN\s+(\w+)/gi,
  ];

  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(sql)) !== null) {
      const name = match[1];
      // Skip SQL keywords that might follow FROM/JOIN
      if (!/^(SELECT|WHERE|ON|AND|OR|AS|SET|INTO|VALUES)$/i.test(name)) {
        tables.add(name);
      }
    }
  }

  return Array.from(tables);
}
