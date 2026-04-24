// ============================================================
// POST /api/query — Main NL → SQL → Execute endpoint
// ============================================================
import { NextRequest, NextResponse } from 'next/server';
import { generateSQL } from '@/lib/ai/groq-client';
import { buildSystemPrompt, buildRetryPrompt } from '@/lib/ai/prompt-templates';
import { validateQuery } from '@/lib/ai/query-validator';
import { getSchemaAsText, getDatabaseSchema } from '@/lib/db/schema';
import { getReadonlyDatabase } from '@/lib/db/connection';
import { sanitizeInput, checkRateLimit } from '@/lib/utils/sanitize';
import type { QueryRequest } from '@/types';

const MAX_RETRIES = 2;

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const sessionId = request.headers.get('x-session-id') || 'default';
    if (!checkRateLimit(sessionId)) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please wait a moment before trying again.' },
        { status: 429 }
      );
    }

    const body: QueryRequest = await request.json();
    const question = sanitizeInput(body.question);

    if (!question) {
      return NextResponse.json(
        { error: 'Please provide a question.' },
        { status: 400 }
      );
    }

    // Get schema context
    const schemaText = getSchemaAsText();
    const schema = getDatabaseSchema();
    const systemPrompt = buildSystemPrompt(schemaText);

    // Build conversation messages
    const messages = [
      ...(body.conversationHistory || []).map((msg) => ({
        role: msg.role,
        content: msg.content,
      })),
      { role: 'user', content: question },
    ];

    // Generate SQL with retry loop
    let lastError = '';
    let lastSQL = '';

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const currentMessages = attempt === 0
          ? messages
          : [
              ...messages,
              {
                role: 'user',
                content: buildRetryPrompt(question, lastSQL, lastError),
              },
            ];

        const aiResponse = await generateSQL(systemPrompt, currentMessages);
        lastSQL = aiResponse.sql;

        // Validate the generated SQL
        const validation = validateQuery(aiResponse.sql, schema);

        if (!validation.valid) {
          lastError = validation.reason || 'Invalid query';
          if (attempt === MAX_RETRIES) {
            return NextResponse.json({
              sql: aiResponse.sql,
              results: null,
              explanation: aiResponse.explanation,
              error: `Query validation failed after ${MAX_RETRIES + 1} attempts: ${lastError}`,
            });
          }
          continue;
        }

        // Execute the validated query
        const finalSQL = validation.sanitizedQuery || aiResponse.sql;
        const startTime = Date.now();

        const db = getReadonlyDatabase();
        const stmt = db.prepare(finalSQL);
        const rows = stmt.all() as Record<string, unknown>[];
        const executionTime = Date.now() - startTime;

        // Get column names
        const columns = rows.length > 0 ? Object.keys(rows[0]) : [];

        return NextResponse.json({
          sql: finalSQL,
          results: {
            columns,
            rows,
            rowCount: rows.length,
            executionTime,
          },
          explanation: aiResponse.explanation,
        });
      } catch (aiError) {
        lastError = aiError instanceof Error ? aiError.message : 'Unknown AI error';
        if (attempt === MAX_RETRIES) {
          return NextResponse.json({
            sql: lastSQL,
            results: null,
            explanation: '',
            error: `Failed to generate valid query: ${lastError}`,
          });
        }
      }
    }

    return NextResponse.json(
      { error: 'Unexpected error in query processing' },
      { status: 500 }
    );
  } catch (error) {
    console.error('Query API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
