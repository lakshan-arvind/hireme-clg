/**
 * integrations/index.js — External integration adapter registry.
 */

export * as LearningPlatformAdapter from './LearningPlatformAdapter';
export * as CertificationProviderAdapter from './CertificationProviderAdapter';
export * as InstitutionDatabaseAdapter from './InstitutionDatabaseAdapter';
export * as IndustryDataAdapter from './IndustryDataAdapter';

export function getIntegrationSummary() {
  return [
    { id: 'learning', label: 'Learning Platforms', status: 'mock', providers: ['Coursera', 'Udemy', 'edX', 'GeeksforGeeks', 'freeCodeCamp'] },
    { id: 'certification', label: 'Certification Providers', status: 'mock', providers: ['Coursera', 'Google', 'AWS', 'NPTEL'] },
    { id: 'institution', label: 'Institutional Databases', status: 'mock', providers: ['Institution SIS'] },
    { id: 'industry', label: 'Industry Data Providers', status: 'mock', providers: ['Skill Demand API'] },
  ];
}
