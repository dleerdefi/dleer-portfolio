// A valid inquiry body, as the form posts it, for the forms tests.
export const validBody = () => ({
  name: 'Pat Engineer',
  email: 'pat@example.com',
  company: 'Example Builders',
  role: 'Project Engineer',
  companyType: 'General contractor',
  interests: ['Team training', 'Project setup'],
  timeline: 'This month',
  message: 'We have a 300-sheet set and a submittal log to build.',
  updates: false,
  source: { utm_source: 'github', utm_medium: 'readme', landing: '/construction?utm_source=github' },
});
