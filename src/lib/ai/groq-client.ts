// ============================================================
// Groq API Client
// ============================================================
import type { AIResponse } from '@/types';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export async function generateSQL(
  systemPrompt: string,
  conversationMessages: { role: string; content: string }[]
): Promise<AIResponse> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error('GROQ_API_KEY environment variable is not set');
  }

  const model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

  const messages = [
    { role: 'system', content: systemPrompt },
    ...conversationMessages,
  ];

  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.1,
      max_tokens: 1024,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Groq API error (${response.status}): ${errorBody}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('No content in Groq API response');
  }

  try {
    const parsed = JSON.parse(content);
    return {
      sql: parsed.sql || '',
      explanation: parsed.explanation || 'No explanation provided.',
    };
  } catch {
    // If JSON parsing fails, try to extract SQL from the text
    const sqlMatch = content.match(/```sql\s*([\s\S]*?)```/);
    if (sqlMatch) {
      return {
        sql: sqlMatch[1].trim(),
        explanation: 'Query generated from AI response.',
      };
    }
    throw new Error('Failed to parse AI response as JSON');
  }
}
