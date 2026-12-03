import { describe, expect, it } from 'vitest';
import { autoReply, inquiryRows, leadEmail } from '@/lib/forms/inquiry-emails';
import { inquirySchema } from '@/lib/forms/inquiry-schema';
import { validBody } from './fixtures';

const inquiry = (change: object = {}) => inquirySchema.parse({ ...validBody(), ...change });

describe('inquiry emails', () => {
  it('subjects the lead with the first interest, the company and the source', async () => {
    expect((await leadEmail(inquiry())).subject).toBe('[Inquiry] Team training | Example Builders | github');
    expect((await leadEmail(inquiry({ source: {} }))).subject).toBe('[Inquiry] Team training | Example Builders | direct');
  });

  it('escapes what the visitor typed, in every field', async () => {
    const email = await leadEmail(
      inquiry({ name: '<script>alert(1)</script>', company: '"><img src=x>', message: 'Hi <b>there</b>, see this' })
    );
    expect(email.html).not.toContain('<script>');
    expect(email.html).not.toContain('<img src=x>');
    expect(email.html).not.toContain('<b>there</b>');
    expect(email.html).toContain('&lt;script&gt;');
    expect(email.text).toContain('Hi <b>there</b>, see this');
  });

  it('lists every field, the source last', () => {
    const rows = inquiryRows(inquiry()).map(([k]) => k);
    expect(rows.slice(0, 3)).toEqual(['Name', 'Email', 'Company']);
    expect(rows.slice(-5)).toEqual(['utm_source', 'utm_medium', 'utm_campaign', 'Landing page', 'Referrer']);
  });

  it('auto-replies with the booking link only when there is one', async () => {
    const links = [{ label: 'Writing', url: 'https://site.example/construction#writing' }];
    const withLink = await autoReply({ name: 'Pat Engineer', owner: 'Sam Owner', bookingUrl: 'https://cal.example/sam', links });
    expect(withLink.subject).toBe('Thanks, Sam here');
    expect(withLink.html).toContain('https://cal.example/sam');
    expect(withLink.text).toMatch(/Hi Pat,/);
    expect(withLink.text).toContain('one business day');
    const without = await autoReply({ name: 'Pat', owner: 'Sam Owner', links });
    expect(without.html).not.toContain('20-minute call');
    expect(without.html).toContain('#writing');
  });
});
