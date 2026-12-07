import { createAdminClient } from '@/lib/supabase/admin';
import { TranscriptLine } from '@/lib/types';
import { getVapiCall } from '@/lib/vapi/server';
import type { BotMessage, UserMessage } from '@vapi-ai/web/dist/api';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const message = body?.message;

  if (message?.type !== 'end-of-call-report' || !message.call?.id) {
    return Response.json({ ok: true });
  }

  const call = await getVapiCall(message.call.id);

  const metadata = call?.assistant?.metadata as { sessionId?: string };
  const sessionId = metadata.sessionId;
  if (!call || call.status !== 'ended' || !sessionId) {
    return Response.json({ ok: true });
  }

  const endedAt = call.endedAt ? new Date(call.endedAt) : new Date();
  const durationSeconds = call.startedAt
    ? Math.max(
        0,
        Math.round(
          (endedAt.getTime() - new Date(call.startedAt).getTime()) / 1000,
        ),
      )
    : 0;

  const transcript: TranscriptLine[] = (call.messages ?? [])
    ?.filter(
      (m): m is UserMessage | BotMessage =>
        m.role === 'user' || m.role === 'bot',
    )
    .map((m) => ({
      role: m.role === 'bot' ? 'assistant' : 'user',
      text: m.message,
    }));

  const supabase = createAdminClient();

  const { error } = await supabase
    .from('sessions')
    .update({
      ended_at: endedAt.toISOString(),
      duration_seconds: durationSeconds,
      transcript,
      vapi_call_id: call.id,
      status: durationSeconds > 0 ? 'ended' : 'failed',
    })
    .eq('id', sessionId)
    .eq('status', 'in_progress');

  if (error) {
    console.error('Vapi webhook update failed:', error.message);
    return Response.json({ error: 'Update failed' }, { status: 500 });
  }

  return Response.json({ ok: true });
}
