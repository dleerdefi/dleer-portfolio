import React from 'react';
import { render, toPlainText } from '@react-email/render';
import type { Inquiry } from './inquiry-schema';
import { sourceLabel } from './source';

// The two emails an inquiry sends (docs/CONSTRUCTION_FUNNEL_SPEC.md, PR B): the lead to the site's
// owner, every field in a table with the source last, and the auto-reply to the visitor. React
// escapes every value it renders, so nothing a visitor types reaches the HTML as markup. Email
// clients ignore CSS variables, so the few colors here are written out.

export interface Email {
  subject: string;
  html: string;
  text: string;
}

const body: React.CSSProperties = { fontFamily: 'Arial, Helvetica, sans-serif', color: '#1f2328', lineHeight: 1.6, margin: 0, padding: '24px' };
const cell: React.CSSProperties = { padding: '6px 12px 6px 0', borderBottom: '1px solid #e5e7eb', verticalAlign: 'top', textAlign: 'left' };
const label: React.CSSProperties = { ...cell, color: '#57606a', whiteSpace: 'nowrap', fontWeight: 400 };

function Page({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <html lang="en">
      {/* An email document, not a Next page: next/head does not apply */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
      </head>
      <body style={body}>
        <div style={{ maxWidth: 600, margin: '0 auto' }}>{children}</div>
      </body>
    </html>
  );
}

async function build(subject: string, element: React.ReactElement): Promise<Email> {
  const html = await render(element);
  return { subject, html, text: toPlainText(html) };
}

/** The inquiry's rows, in the form's order; the source fields last. */
export function inquiryRows(inquiry: Inquiry): [string, string][] {
  const s = inquiry.source ?? {};
  return [
    ['Name', inquiry.name],
    ['Email', inquiry.email],
    ['Company', inquiry.company],
    ['Role', inquiry.role],
    ['Company type', inquiry.companyType],
    ['Interested in', inquiry.interests.join(', ')],
    ['Timeline', inquiry.timeline],
    ['Message', inquiry.message],
    ['Updates', inquiry.updates ? 'Yes, email me about new tutorials and releases' : 'No'],
    ['utm_source', s.utm_source || ''],
    ['utm_medium', s.utm_medium || ''],
    ['utm_campaign', s.utm_campaign || ''],
    ['Landing page', s.landing || ''],
    ['Referrer', s.referrer || ''],
  ];
}

/** To the site's owner: `[Inquiry] <first interest> | <company> | <utm_source or direct>`. */
export function leadEmail(inquiry: Inquiry): Promise<Email> {
  const subject = `[Inquiry] ${inquiry.interests[0]} | ${inquiry.company} | ${sourceLabel(inquiry.source ?? {})}`;
  return build(
    subject,
    <Page title={subject}>
      <h1 style={{ fontSize: 20, margin: '0 0 16px' }}>New inquiry from {inquiry.name}</h1>
      <table cellPadding={0} cellSpacing={0} role="presentation" style={{ borderCollapse: 'collapse', width: '100%' }}>
        <tbody>
          {inquiryRows(inquiry).map(([k, v]) => (
            <tr key={k}>
              <th scope="row" style={label}>
                {k}
              </th>
              <td style={{ ...cell, whiteSpace: 'pre-wrap' }}>{v || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p style={{ marginTop: 16, color: '#57606a', fontSize: 13 }}>Reply to this email to answer {inquiry.name} directly.</p>
    </Page>
  );
}

export interface AutoReplyOptions {
  /** The visitor's name as typed; the greeting uses the first word */
  name: string;
  /** The site owner's name; the subject and signature use the first word */
  owner: string;
  bookingUrl?: string;
  /** Places to look meanwhile: the tutorials, the writing, the repositories */
  links: { label: string; url: string }[];
}

/** To the visitor, from the site: "Thanks, <owner> here". */
export function autoReply({ name, owner, bookingUrl, links }: AutoReplyOptions): Promise<Email> {
  const me = owner.trim().split(/\s+/)[0] || owner;
  const them = name.trim().split(/\s+/)[0] || name;
  const subject = `Thanks, ${me} here`;
  const link: React.CSSProperties = { color: '#0b57d0' };
  return build(
    subject,
    <Page title={subject}>
      <p>Hi {them},</p>
      <p>Thanks for writing. I read every inquiry myself and I&apos;ll reply within one business day.</p>
      {bookingUrl && (
        <p>
          If you&apos;d rather talk it through, pick a time for a free 20-minute call:{' '}
          <a href={bookingUrl} style={link}>
            {bookingUrl}
          </a>
        </p>
      )}
      {links.length > 0 && (
        <>
          <p>In the meantime:</p>
          <ul>
            {links.map((l) => (
              <li key={l.url}>
                <a href={l.url} style={link}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
      <p>
        Talk soon,
        <br />
        {me}
      </p>
    </Page>
  );
}
