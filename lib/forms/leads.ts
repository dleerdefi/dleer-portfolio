import type { Resend } from 'resend';
import type { Inquiry } from './inquiry-schema';
import { sourceLabel } from './source';

/**
 * Files an inquiry's sender as a Resend contact: in the leads segment (RESEND_SEGMENT_LEADS), and
 * in the updates segment (RESEND_SEGMENT_UPDATES) only when they ticked the box. Created when new;
 * when the address is already a contact, its properties are updated and it is added to the
 * segments. The properties (company, role, company_type, interests, source) must exist in Resend
 * as contact properties. Never throws: a failure is logged and the inquiry still succeeds, since
 * the email to the owner is the record. Returns whether every call went through.
 */
export async function fileLead(resend: Resend, inquiry: Inquiry): Promise<boolean> {
  const segmentIds = [
    process.env.RESEND_SEGMENT_LEADS,
    inquiry.updates ? process.env.RESEND_SEGMENT_UPDATES : undefined,
  ].filter((id): id is string => !!id);
  if (segmentIds.length === 0) return true;

  const [firstName, ...rest] = inquiry.name.trim().split(/\s+/);
  const properties = {
    company: inquiry.company,
    role: inquiry.role,
    company_type: inquiry.companyType,
    interests: inquiry.interests.join(', '),
    source: sourceLabel(inquiry.source ?? {}),
  };

  try {
    const created = await resend.contacts.create({
      email: inquiry.email,
      firstName,
      lastName: rest.join(' ') || undefined,
      properties,
      segments: segmentIds.map((id) => ({ id })),
    });
    if (!created.error) return true;

    // Most often the address is already a contact: update it and add it to the segments
    let ok = true;
    const updated = await resend.contacts.update({ email: inquiry.email, properties });
    if (updated.error) {
      ok = false;
      console.error('Resend contact create and update failed:', created.error.message, '/', updated.error.message);
    }
    for (const segmentId of segmentIds) {
      const added = await resend.contacts.segments.add({ email: inquiry.email, segmentId });
      if (added.error) {
        ok = false;
        console.error('Resend segment add failed:', added.error.message);
      }
    }
    return ok;
  } catch (error) {
    console.error('Resend contact failed:', error instanceof Error ? error.message : error);
    return false;
  }
}
