/**
 * CertificationProviderAdapter — Mock adapter for certification providers.
 */

import { CERTIFICATIONS } from '../../data/studentMockData';

const PROVIDERS = {
  coursera: { id: 'coursera', name: 'Coursera', connected: false },
  google: { id: 'google', name: 'Google', connected: false },
  aws: { id: 'aws', name: 'AWS', connected: false },
  nptel: { id: 'nptel', name: 'NPTEL', connected: false },
  hireme: { id: 'hireme', name: 'HireMe Verified', connected: true },
};

export function getProviders() {
  return Object.values(PROVIDERS).map((p) => ({
    ...p,
    status: p.connected ? 'connected' : 'mock',
  }));
}

export async function verifyCredential(credentialId, provider = 'hireme') {
  await new Promise((r) => setTimeout(r, 500));
  const cert = CERTIFICATIONS.find((c) => c.credentialId === credentialId);
  return {
    success: !!cert,
    verified: cert?.verified ?? false,
    credentialId,
    provider,
    certification: cert || null,
    message: cert ? 'Credential verified (mock)' : 'Credential not found',
    source: 'mock',
  };
}

export async function listAvailableCertifications(skill = '') {
  await new Promise((r) => setTimeout(r, 300));
  let items = CERTIFICATIONS;
  if (skill) {
    const q = skill.toLowerCase();
    items = items.filter((c) => c.skills.some((s) => s.toLowerCase().includes(q)));
  }
  return { success: true, data: items, source: 'mock' };
}

export default { getProviders, verifyCredential, listAvailableCertifications };
