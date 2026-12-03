import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { resetRateLimits } from '@/lib/forms/spam';
import { validBody } from './fixtures';

// /api/inquiry and /api/contact against a stubbed Resend: the order of the calls, the escaping,
// and a failed contact call that still answers success.
const send = vi.fn();
const createContact = vi.fn();
const updateContact = vi.fn();
const addSegment = vi.fn();
vi.mock('resend', () => ({
  Resend: class {
    emails = { send };
    contacts = { create: createContact, update: updateContact, segments: { add: addSegment } };
  },
}));
vi.mock('content-collections', () => ({ allBlogs: [], allProjects: [], allServices: [] }));

const post = (path: string, body: object) =>
  new NextRequest(`https://site.example${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': `10.0.0.${Math.floor(Math.random() * 250)}` },
    body: JSON.stringify(body),
  });
const earlier = () => new Date(Date.now() - 10_000).toISOString();

beforeEach(() => {
  resetRateLimits();
  vi.stubEnv('NEXT_PUBLIC_FEATURE_SERVICES', 'true');
  vi.stubEnv('RESEND_API_KEY', 're_test');
  vi.stubEnv('NEXT_PUBLIC_CONTACT_EMAIL', 'owner@site.example');
  vi.stubEnv('RESEND_FROM_EMAIL', 'hello@site.example');
  vi.stubEnv('RESEND_SEGMENT_LEADS', 'seg_leads');
  vi.stubEnv('RESEND_SEGMENT_UPDATES', 'seg_updates');
  send.mockResolvedValue({ data: { id: 'em_1' }, error: null });
  createContact.mockResolvedValue({ data: { id: 'ct_1' }, error: null });
  updateContact.mockResolvedValue({ data: { id: 'ct_1' }, error: null });
  addSegment.mockResolvedValue({ data: { id: 'ct_1' }, error: null });
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe('/api/inquiry', () => {
  it('emails the owner, then the visitor, then files the lead in the leads segment', async () => {
    const { POST } = await import('@/app/api/inquiry/route');
    const res = await POST(post('/api/inquiry', { ...validBody(), timestamp: earlier() }));
    expect(res.status).toBe(200);
    expect(send).toHaveBeenCalledTimes(2);
    const [lead, reply] = send.mock.calls.map((c) => c[0]);
    expect(lead).toMatchObject({ to: 'owner@site.example', replyTo: 'pat@example.com', subject: '[Inquiry] Team training | Example Builders | github' });
    expect(lead.text).toBeTruthy();
    expect(reply).toMatchObject({ to: 'pat@example.com', replyTo: 'owner@site.example', from: 'hello@site.example' });
    expect(createContact).toHaveBeenCalledWith(expect.objectContaining({ email: 'pat@example.com', segments: [{ id: 'seg_leads' }] }));
  });

  it('adds the updates segment only when the box is ticked', async () => {
    const { POST } = await import('@/app/api/inquiry/route');
    await POST(post('/api/inquiry', { ...validBody(), updates: true, timestamp: earlier() }));
    expect(createContact.mock.calls[0][0].segments).toEqual([{ id: 'seg_leads' }, { id: 'seg_updates' }]);
  });

  it('still succeeds when the contact call fails', async () => {
    createContact.mockRejectedValue(new Error('Resend is down'));
    const { POST } = await import('@/app/api/inquiry/route');
    const res = await POST(post('/api/inquiry', { ...validBody(), timestamp: earlier() }));
    expect(res.status).toBe(200);
    expect(console.error).toHaveBeenCalled();
  });

  it('updates an existing contact and adds it to the segments', async () => {
    createContact.mockResolvedValue({ data: null, error: { message: 'Contact already exists' } });
    const { POST } = await import('@/app/api/inquiry/route');
    await POST(post('/api/inquiry', { ...validBody(), timestamp: earlier() }));
    expect(updateContact).toHaveBeenCalledWith(expect.objectContaining({ email: 'pat@example.com' }));
    expect(addSegment).toHaveBeenCalledWith({ email: 'pat@example.com', segmentId: 'seg_leads' });
  });

  it('fails when the email to the owner fails, and sends nothing else', async () => {
    send.mockResolvedValueOnce({ data: null, error: { message: 'invalid_api_key' } });
    const { POST } = await import('@/app/api/inquiry/route');
    const res = await POST(post('/api/inquiry', { ...validBody(), timestamp: earlier() }));
    expect(res.status).toBe(500);
    expect(send).toHaveBeenCalledTimes(1);
    expect(createContact).not.toHaveBeenCalled();
  });

  it('names the bad field', async () => {
    const { POST } = await import('@/app/api/inquiry/route');
    const res = await POST(post('/api/inquiry', { ...validBody(), interests: [], timestamp: earlier() }));
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ field: 'interests' });
    expect(send).not.toHaveBeenCalled();
  });

  it('turns away a bot: honeypot, too fast, or the flag off', async () => {
    const { POST } = await import('@/app/api/inquiry/route');
    expect((await POST(post('/api/inquiry', { ...validBody(), website: 'x', timestamp: earlier() }))).status).toBe(400);
    expect((await POST(post('/api/inquiry', { ...validBody(), timestamp: new Date().toISOString() }))).status).toBe(400);
    vi.stubEnv('NEXT_PUBLIC_FEATURE_SERVICES', 'false');
    expect((await POST(post('/api/inquiry', { ...validBody(), timestamp: earlier() }))).status).toBe(404);
    expect(send).not.toHaveBeenCalled();
  });
});

describe('/api/contact', () => {
  it('escapes the name and email as well as the message', async () => {
    const { POST } = await import('@/app/api/contact/route');
    const res = await POST(
      post('/api/contact', {
        name: '<b>Mallory</b>',
        email: 'm"><script>@x.io',
        message: 'Hello <i>there</i>, a message',
        timestamp: earlier(),
      })
    );
    expect(res.status).toBe(200);
    const { html } = send.mock.calls[0][0];
    expect(html).not.toMatch(/<b>Mallory|<script>|<i>there/);
    expect(html).toContain('&lt;b&gt;Mallory&lt;/b&gt;');
  });
});
