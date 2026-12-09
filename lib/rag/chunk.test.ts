import { describe, expect, it } from 'vitest';
import { chunkText } from './chunk';

describe('chunkText', () => {
  it('keeps short text as one chunk', async () => {
    expect(await chunkText('Plants make food from light.')).toEqual([
      'Plants make food from light.',
    ]);
  });

  it('splits long text into chunks of at most 800 characters', async () => {
    const text = Array.from(
      { length: 30 },
      (_, i) => `Paragraph ${i}. ${'word '.repeat(30)}`,
    ).join('\n\n');
    const chunks = await chunkText(text);

    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((chunk) => chunk.length <= 800)).toBe(true);
  });

  it('returns nothing for empty text', async () => {
    expect(await chunkText('   \n\n  ')).toEqual([]);
  });
});
