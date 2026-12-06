import { describe, expect, it } from 'vitest';
import { SUBJECTS } from './constants';
import {
  companionFiltersSchema,
  companionSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
} from './validations';

describe('signUpSchema', () => {
  const valid = {
    fullName: 'Sara Khan',
    email: 'sara@example.com',
    password: 'abc12345',
  };

  it('accepts a valid name, email and password', () => {
    expect(signUpSchema.safeParse(valid).success).toBe(true);
  });

  it('trims spaces around the name', () => {
    const result = signUpSchema.safeParse({
      ...valid,
      fullName: '  Sara Khan  ',
    });
    expect(result.data?.fullName).toBe('Sara Khan');
  });

  it('rejects a name with only spaces', () => {
    expect(signUpSchema.safeParse({ ...valid, fullName: '   ' }).success).toBe(
      false,
    );
  });

  it('rejects a one-letter name', () => {
    expect(signUpSchema.safeParse({ ...valid, fullName: 'S' }).success).toBe(
      false,
    );
  });

  it('rejects an invalid email', () => {
    expect(signUpSchema.safeParse({ ...valid, email: 'sara' }).success).toBe(
      false,
    );
  });

  it('rejects a password shorter than 8 characters', () => {
    const result = signUpSchema.safeParse({ ...valid, password: 'abc1234' });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(['password']);
  });

  it('accepts a password of exactly 8 characters', () => {
    expect(
      signUpSchema.safeParse({ ...valid, password: 'abcd1234' }).success,
    ).toBe(true);
  });
});

describe('signInSchema', () => {
  const valid = { email: 'sara@example.com', password: 'abc12345' };

  it('accepts a valid email and password', () => {
    expect(signInSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects an empty password', () => {
    expect(signInSchema.safeParse({ ...valid, password: '' }).success).toBe(
      false,
    );
  });

  it('accepts a short password so older accounts can still sign in', () => {
    expect(signInSchema.safeParse({ ...valid, password: 'abc' }).success).toBe(
      true,
    );
  });

  it('rejects an invalid email', () => {
    expect(signInSchema.safeParse({ ...valid, email: 'sara@' }).success).toBe(
      false,
    );
  });
});

describe('forgotPasswordSchema', () => {
  it('accepts a valid email', () => {
    expect(
      forgotPasswordSchema.safeParse({ email: 'sara@example.com' }).success,
    ).toBe(true);
  });

  it('rejects an invalid email', () => {
    expect(
      forgotPasswordSchema.safeParse({ email: 'not-an-email' }).success,
    ).toBe(false);
  });
});

describe('resetPasswordSchema', () => {
  it('accepts matching passwords', () => {
    const result = resetPasswordSchema.safeParse({
      password: 'abc12345',
      confirmPassword: 'abc12345',
    });
    expect(result.success).toBe(true);
  });

  it('rejects different passwords and shows the error on confirmPassword', () => {
    const result = resetPasswordSchema.safeParse({
      password: 'abc12345',
      confirmPassword: 'abc12346',
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(['confirmPassword']);
  });

  it('rejects a new password shorter than 8 characters', () => {
    const result = resetPasswordSchema.safeParse({
      password: 'abc1234',
      confirmPassword: 'abc1234',
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(['password']);
  });
});

describe('companionSchema', () => {
  const valid = {
    name: 'Neura the Brainy Explorer',
    topic: 'How neurons work',
    subject: 'science',
    voice: 'female',
    style: 'casual',
    durationMinutes: 15,
    isPublic: false,
  };

  const fieldWithError = (data: unknown) =>
    companionSchema.safeParse(data).error?.issues[0].path;

  it('accepts a valid companion', () => {
    expect(companionSchema.safeParse(valid).success).toBe(true);
  });

  it('trims spaces around the name and topic', () => {
    const result = companionSchema.safeParse({
      ...valid,
      name: '  Neura  ',
      topic: '  How neurons work  ',
    });
    expect(result.data?.name).toBe('Neura');
    expect(result.data?.topic).toBe('How neurons work');
  });

  it('rejects an empty name', () => {
    expect(fieldWithError({ ...valid, name: '' })).toEqual(['name']);
  });

  it('rejects a one-letter name', () => {
    expect(fieldWithError({ ...valid, name: 'N' })).toEqual(['name']);
  });

  it('rejects a name made of only spaces', () => {
    expect(fieldWithError({ ...valid, name: '     ' })).toEqual(['name']);
  });

  it('accepts a name of exactly 50 characters', () => {
    expect(companionSchema.safeParse({ ...valid, name: 'a'.repeat(50) }).success).toBe(true);
  });

  it('rejects a name longer than 50 characters', () => {
    expect(fieldWithError({ ...valid, name: 'a'.repeat(51) })).toEqual(['name']);
  });

  it('rejects a one-letter topic', () => {
    expect(fieldWithError({ ...valid, topic: 'x' })).toEqual(['topic']);
  });

  it('accepts a topic of exactly 200 characters', () => {
    expect(companionSchema.safeParse({ ...valid, topic: 'a'.repeat(200) }).success).toBe(true);
  });

  it('rejects a topic longer than 200 characters', () => {
    expect(fieldWithError({ ...valid, topic: 'a'.repeat(201) })).toEqual(['topic']);
  });

  it.each(SUBJECTS)('accepts the subject %s', (subject) => {
    expect(companionSchema.safeParse({ ...valid, subject }).success).toBe(true);
  });

  it('rejects a subject that is not in the list', () => {
    expect(fieldWithError({ ...valid, subject: 'astrology' })).toEqual(['subject']);
  });

  it('rejects a voice that is not in the list', () => {
    expect(fieldWithError({ ...valid, voice: 'robot' })).toEqual(['voice']);
  });

  it('rejects a teaching style that is not in the list', () => {
    expect(fieldWithError({ ...valid, style: 'strict' })).toEqual(['style']);
  });

  it.each([5, 60])('accepts a session length of %i minutes', (durationMinutes) => {
    expect(companionSchema.safeParse({ ...valid, durationMinutes }).success).toBe(true);
  });

  it.each([4, 61, 0, -10])('rejects a session length of %i minutes', (durationMinutes) => {
    expect(fieldWithError({ ...valid, durationMinutes })).toEqual(['durationMinutes']);
  });

  it('rejects a session length that is not a whole number', () => {
    expect(fieldWithError({ ...valid, durationMinutes: 15.5 })).toEqual(['durationMinutes']);
  });

  it('rejects a session length sent as text', () => {
    expect(fieldWithError({ ...valid, durationMinutes: '15' })).toEqual(['durationMinutes']);
  });

  it('rejects a missing isPublic value', () => {
    const withoutIsPublic: Partial<typeof valid> = { ...valid };
    delete withoutIsPublic.isPublic;
    expect(fieldWithError(withoutIsPublic)).toEqual(['isPublic']);
  });
});

describe('companionFiltersSchema', () => {
  it('reads a search and a subject from the URL', () => {
    expect(
      companionFiltersSchema.parse({ q: 'neurons', subject: 'science' }),
    ).toEqual({ q: 'neurons', subject: 'science' });
  });

  it('uses an empty search and no subject when the URL has none', () => {
    expect(companionFiltersSchema.parse({})).toEqual({
      q: '',
      subject: undefined,
    });
  });

  it('trims spaces around the search', () => {
    expect(companionFiltersSchema.parse({ q: '  neurons  ' }).q).toBe(
      'neurons',
    );
  });

  it('ignores a subject that is not in the list', () => {
    expect(
      companionFiltersSchema.parse({ subject: 'astrology' }).subject,
    ).toBeUndefined();
  });

  it('ignores a search longer than 100 characters', () => {
    expect(companionFiltersSchema.parse({ q: 'a'.repeat(101) }).q).toBe('');
  });

  it('ignores repeated params that arrive as arrays', () => {
    expect(
      companionFiltersSchema.parse({ q: ['a', 'b'], subject: ['maths'] }),
    ).toEqual({ q: '', subject: undefined });
  });
});
