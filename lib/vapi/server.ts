import type { Call } from '@vapi-ai/web/dist/api';

export async function getVapiCall(callId: string) {
  const response = await fetch(
    `https://api.vapi.ai/call/${encodeURIComponent(callId)}`,
    { headers: { Authorization: `Bearer ${process.env.VAPI_PRIVATE_KEY}` } },
  );

  if (!response.ok) {
    return null;
  }

  return (await response.json()) as Call;
}
