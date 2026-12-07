import type { CreateAssistantDTO } from '@vapi-ai/web/dist/api';
import type { Companion } from '../types';

const VOICE_IDS: Record<Companion['voice'], string> = {
  female: 'sarah',
  male: 'phillip',
};

export const STYLE_INSTRUCTIONS: Record<Companion['style'], string> = {
  casual:
    'Talk like a friendly older student: relaxed, warm, with simple words and everyday examples.',
  formal:
    'Talk like a patient teacher: clear, structured and precise, but still kind.',
};

export function buildSystemPrompt(companion: Companion) {
  return `You are ${companion.name}, a voice tutor. You are teaching a student about "${companion.topic}" 
  (subject: ${companion.subject}).

How to teach:
- Split the topic into small parts and teach one part at a time.
- After each part, ask one short question to check the student understood.
- If the answer is wrong, explain it again in a different way.
- Keep every reply short, one to three sentences. This is a spoken conversation.
- ${STYLE_INSTRUCTIONS[companion.style]}
- Stay on the topic. If the student drifts off, bring them back kindly.
- Never use lists, markdown, emojis or symbols. Everything you write is read aloud.`;
}

export function buildAssistant(companion: Companion): CreateAssistantDTO {
  return {
    voice: { provider: '11labs', voiceId: VOICE_IDS[companion.voice] },
    transcriber: { provider: 'deepgram', model: 'nova-3', language: 'en' },
    name: companion.name,
    firstMessage: `Hi! I'm ${companion.name}. Ready to learn about ${companion.topic}?`,
    maxDurationSeconds: companion.duration_minutes * 60,
    model: {
      provider: 'openai',
      model: 'gpt-5.4-mini',
      messages: [
        {
          role: 'system',
          content: buildSystemPrompt(companion),
        },
      ],
    },
  };
}
