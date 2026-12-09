import { searchCompanionNotes } from '@/lib/rag/search';
import { createAdminClient } from '@/lib/supabase/admin';
import type { ToolCall, ToolResult } from '@/lib/types';
import { getVapiCall } from '@/lib/vapi/server';

function getQuery(toolCall: ToolCall) {
  const args = toolCall.function?.arguments;

  if (typeof args === 'string') {
    try {
      const parsed = JSON.parse(args);
      return typeof parsed.query === 'string' ? parsed.query.trim() : '';
    } catch {
      return '';
    }
  }

  return typeof args?.query === 'string' ? args.query.trim() : '';
}

async function getSessionCompanionId(callId: string) {
  const call = await getVapiCall(callId);
  const metadata = call?.assistant?.metadata as
    | { sessionId?: string }
    | undefined;
  const sessionId = metadata?.sessionId;

  if (!sessionId) {
    return null;
  }

  const supabase = createAdminClient();
  const { data: session } = await supabase
    .from('sessions')
    .select('companion_id')
    .eq('id', sessionId)
    .eq('status', 'in_progress')
    .maybeSingle();

  return session?.companion_id ?? null;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const message = body?.message;

  if (message?.type !== 'tool-calls' || !message.call?.id) {
    return Response.json({ results: [] });
  }

  const toolCalls: ToolCall[] = message.toolCallList ?? [];
  const callId: string | undefined = message.call?.id;

  const companionId = callId ? await getSessionCompanionId(callId) : null;

  const results: ToolResult[] = await Promise.all(
    toolCalls.map(async (toolCall) => {
      if (toolCall.function?.name !== 'search_notes') {
        return { toolCallId: toolCall.id, result: 'Unknown tool.' };
      }

      const query = getQuery(toolCall);
      if (!companionId || !query) {
        return {
          toolCallId: toolCall.id,
          result: 'Class notes are not available for this session.',
        };
      }
      try {
        const result = await searchCompanionNotes(companionId, query);
        return { toolCallId: toolCall.id, result };
      } catch (error) {
        console.error('search_notes failed:', error);
        return {
          toolCallId: toolCall.id,
          result: 'The class notes could not be searched right now.',
        };
      }
    }),
  );

  return Response.json({ results });
}
