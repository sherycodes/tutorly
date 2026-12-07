import { describe, expect, it } from 'vitest';
import type { Companion } from '../types';
import {
  buildAssistant,
  buildSystemPrompt,
  STYLE_INSTRUCTIONS,
} from './assistant';

const companion = {
  name: 'Neura',
  topic: 'Derivatives and integrals',
  subject: 'maths',
  voice: 'female',
  style: 'casual',
  duration_minutes: 15,
} as Companion;

describe('buildSystemPrompt', () => {
  it('includes the name, topic and subject', () => {
    const prompt = buildSystemPrompt(companion);
    expect(prompt).toContain('Neura');
    expect(prompt).toContain('Derivatives and integrals');
    expect(prompt).toContain('maths');
  });

  it('uses the casual instructions for a casual companion', () => {
    const prompt = buildSystemPrompt(companion);
    expect(prompt).toContain(STYLE_INSTRUCTIONS.casual);
    expect(prompt).not.toContain(STYLE_INSTRUCTIONS.formal);
  });

  it('uses the formal instructions for a formal companion', () => {
    const prompt = buildSystemPrompt({ ...companion, style: 'formal' });
    expect(prompt).toContain(STYLE_INSTRUCTIONS.formal);
    expect(prompt).not.toContain(STYLE_INSTRUCTIONS.casual);
  });
});

describe('buildAssistant', () => {
  it('converts the session length to seconds', () => {
    expect(buildAssistant(companion).maxDurationSeconds).toBe(900);
  });

  it('picks a voice that matches the companion', () => {
    const assistant = buildAssistant(companion);
    expect(assistant.voice).toMatchObject({ voiceId: 'sarah' });
  });

  it('greets the student by the companion name', () => {
    expect(buildAssistant(companion).firstMessage).toContain('Neura');
  });
});
