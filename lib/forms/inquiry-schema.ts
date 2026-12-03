import { z } from 'zod';
import {
  COMPANY_TYPES,
  INTERESTS,
  MESSAGE_MAX,
  MESSAGE_MIN,
  ROLES,
  TIMELINES,
  type InquiryField,
} from './inquiry-options';
import { EMAIL_PATTERN } from './spam';

const text = (max: number) => z.string().trim().max(max).optional().default('');

/** Where the visit came from (lib/forms/source.ts), all optional: a visitor may have none. */
export const sourceSchema = z
  .object({
    utm_source: text(100),
    utm_medium: text(100),
    utm_campaign: text(100),
    landing: text(300),
    referrer: text(200),
  })
  .partial()
  .default({});

/** One /construction inquiry, as /api/inquiry accepts it. */
export const inquirySchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(200),
  email: z.string().trim().max(320).regex(EMAIL_PATTERN, 'Please enter a valid email address'),
  company: z.string().trim().min(1, 'Company is required').max(200),
  role: z.enum(ROLES, { error: 'Choose your role' }),
  companyType: z.enum(COMPANY_TYPES, { error: 'Choose your company type' }),
  interests: z.array(z.enum(INTERESTS)).min(1, 'Choose at least one').max(INTERESTS.length),
  timeline: z.enum(TIMELINES, { error: 'Choose a timeline' }),
  message: z
    .string()
    .trim()
    .min(MESSAGE_MIN, `Message must be at least ${MESSAGE_MIN} characters`)
    .max(MESSAGE_MAX, `Message must not exceed ${MESSAGE_MAX} characters`),
  updates: z.boolean().optional().default(false),
  source: sourceSchema,
});

export type Inquiry = z.infer<typeof inquirySchema>;

/** The first field a failed parse names, and its message, for the form to show beside it. */
export function firstIssue(error: z.ZodError): { field?: InquiryField; error: string } {
  const issue = error.issues[0];
  const key = issue?.path[0];
  const fields: InquiryField[] = ['name', 'email', 'company', 'role', 'companyType', 'interests', 'timeline', 'message'];
  const field = fields.find((f) => f === key);
  return { field, error: issue?.message ?? 'Please check the form' };
}
