import { INSTITUTION_PROFILE } from '../data/institutionMockData';

/**
 * Build institution display profile from the authenticated user account.
 * Falls back to mock profile only when no institution name is on the account.
 */
export function getInstitutionProfile(user) {
  const institutionName = (
    user?.institution ||
    user?.organization ||
    user?.college ||
    ''
  ).trim();

  if (!institutionName) {
    return {
      ...INSTITUTION_PROFILE,
      placementOfficer: user?.name || INSTITUTION_PROFILE.placementOfficer,
      contactEmail: user?.email || INSTITUTION_PROFILE.contactEmail,
    };
  }

  const words = institutionName.split(/\s+/).filter(Boolean);
  const acronym = words
    .filter((w) => w.length > 2 && !['of', 'and', 'the', 'for'].includes(w.toLowerCase()))
    .map((w) => w[0])
    .join('')
    .slice(0, 6)
    .toUpperCase();

  const shortName = acronym || institutionName.slice(0, 16);

  const subtitleParts = [];
  if (user?.department) subtitleParts.push(user.department);
  if (user?.designation) subtitleParts.push(user.designation);
  const type = subtitleParts.length > 0
    ? subtitleParts.join(' • ')
    : 'Academic Institution';

  return {
    id: user?.id || 'inst_current',
    name: institutionName,
    shortName,
    logo: '🏛️',
    location: user?.location || 'India',
    type,
    departments: INSTITUTION_PROFILE.departments,
    contactEmail: user?.email || '',
    placementOfficer: user?.name || 'Administrator',
  };
}
