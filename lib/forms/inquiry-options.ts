// The inquiry form's choices (docs/CONSTRUCTION_FUNNEL_SPEC.md, PR B). No zod here: the form
// imports this module, and the schema that checks a submission (inquiry-schema.ts) runs on the
// server only.

export const ROLES = [
  'Project Engineer',
  'Project Manager',
  'Superintendent',
  'VDC or innovation',
  'Operations or executive',
  "Owner's rep",
  'Other',
] as const;

export const COMPANY_TYPES = [
  'General contractor',
  'Specialty contractor',
  "Owner or owner's rep",
  'Architect or engineer',
  'Construction tech',
  'Other',
] as const;

export const INTERESTS = [
  'Team training',
  'Cohort class seat',
  '1:1 working session',
  'Project setup',
  'Custom skills',
  'Ongoing support',
  'AgentCM commercial license',
  'Not sure yet',
] as const;

export const TIMELINES = ['This month', 'In 1 to 3 months', 'Just exploring'] as const;

export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 5000;

/** The fields a visitor fills, in the form's order. */
export type InquiryField =
  | 'name'
  | 'email'
  | 'company'
  | 'role'
  | 'companyType'
  | 'interests'
  | 'timeline'
  | 'message';
