import { Resend } from 'resend';
import { NextRequest, NextResponse } from 'next/server';
import { getPortfolioConfig } from '@/config/portfolio.config';
import { firstIssue, inquirySchema } from '@/lib/forms/inquiry-schema';
import { autoReply, leadEmail } from '@/lib/forms/inquiry-emails';
import { fileLead } from '@/lib/forms/leads';
import { clientIp, honeypotTripped, rateLimited, tooFast } from '@/lib/forms/spam';
import { servicesEnabled, servicesLinks } from '@/lib/services';

/**
 * The /construction inquiry (docs/CONSTRUCTION_FUNNEL_SPEC.md, PR B). The spam layers are the
 * contact form's (lib/forms/spam.ts); the fields are checked by lib/forms/inquiry-schema.ts. A
 * valid inquiry, in this order: emails the owner (NEXT_PUBLIC_CONTACT_EMAIL, replying goes to the
 * visitor), auto-replies to the visitor, and files them as a Resend contact. Only the first can
 * fail the request: it is the record.
 */
export async function POST(req: NextRequest) {
  if (!servicesEnabled()) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  if (rateLimited('inquiry', clientIp(req.headers))) {
    return NextResponse.json({ error: 'Too many messages. Please try again in a few minutes.' }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
  if (honeypotTripped(body.website)) return NextResponse.json({ error: 'Spam detected' }, { status: 400 });
  if (tooFast(body.timestamp)) {
    return NextResponse.json({ error: 'Submission too fast. Please take your time.' }, { status: 400 });
  }

  const parsed = inquirySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json(firstIssue(parsed.error), { status: 400 });
  const inquiry = parsed.data;

  const to = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  if (!process.env.RESEND_API_KEY || !to) {
    console.error('Inquiry: RESEND_API_KEY or NEXT_PUBLIC_CONTACT_EMAIL is not set');
    return NextResponse.json({ error: 'Email is not configured. Please try again later.' }, { status: 500 });
  }
  const resend = new Resend(process.env.RESEND_API_KEY);
  const from = process.env.RESEND_FROM_EMAIL || `noreply@${process.env.NEXT_PUBLIC_DOMAIN || 'localhost'}`;

  try {
    const lead = await leadEmail(inquiry);
    const sent = await resend.emails.send({ from, to, replyTo: inquiry.email, ...lead });
    if (sent.error || !sent.data?.id) {
      console.error('Inquiry email failed:', sent.error?.message ?? 'no id');
      return NextResponse.json({ error: 'Failed to send. Please try again later.' }, { status: 500 });
    }
  } catch (error) {
    console.error('Inquiry email failed:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Failed to send. Please try again later.' }, { status: 500 });
  }

  // From here on a failure is logged and the visitor still hears it went through
  try {
    const reply = await autoReply({
      name: inquiry.name,
      owner: getPortfolioConfig().personal.name,
      bookingUrl: process.env.NEXT_PUBLIC_BOOKING_URL || undefined,
      links: servicesLinks(process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin),
    });
    const sent = await resend.emails.send({ from, to: inquiry.email, replyTo: to, ...reply });
    if (sent.error) console.error('Inquiry auto-reply failed:', sent.error.message);
  } catch (error) {
    console.error('Inquiry auto-reply failed:', error instanceof Error ? error.message : error);
  }
  await fileLead(resend, inquiry);

  return NextResponse.json({ success: true });
}
