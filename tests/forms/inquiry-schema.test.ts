import { describe, expect, it } from 'vitest';
import { firstIssue, inquirySchema } from '@/lib/forms/inquiry-schema';
import { validBody } from './fixtures';

describe('inquiry schema', () => {
  it('accepts a complete inquiry, trimmed, with updates off by default', () => {
    const { updates: _, ...body } = validBody();
    const parsed = inquirySchema.parse({ ...body, name: '  Pat Engineer  ' });
    expect(parsed.name).toBe('Pat Engineer');
    expect(parsed.updates).toBe(false);
    expect(parsed.source.utm_source).toBe('github');
  });

  it('accepts an inquiry with no source', () => {
    const { source: _, ...body } = validBody();
    expect(inquirySchema.parse(body).source).toEqual({});
  });

  it.each([
    ['name', { name: 'P' }],
    ['email', { email: 'pat@example' }],
    ['company', { company: '   ' }],
    ['role', { role: 'Architect' }],
    ['companyType', { companyType: '' }],
    ['interests', { interests: [] }],
    ['interests', { interests: ['Free lunch'] }],
    ['interests', { interests: ['Team training'] }],
    ['timeline', { timeline: 'Someday' }],
    ['message', { message: 'too short' }],
    ['message', { message: 'x'.repeat(5001) }],
  ])('rejects a bad %s and names it', (field, change) => {
    const result = inquirySchema.safeParse({ ...validBody(), ...change });
    expect(result.success).toBe(false);
    if (!result.success) expect(firstIssue(result.error).field).toBe(field);
  });

  it('rejects a source field past its length', () => {
    const result = inquirySchema.safeParse({ ...validBody(), source: { landing: '/'.repeat(301) } });
    expect(result.success).toBe(false);
  });
});
