/**
 * InstitutionDatabaseAdapter — Mock adapter for institutional student databases.
 */

import { INSTITUTION_STUDENTS, INSTITUTION_PROFILE } from '../../data/institutionMockData';

export async function connectInstitution(institutionId) {
  await new Promise((r) => setTimeout(r, 400));
  return {
    success: true,
    institutionId,
    name: INSTITUTION_PROFILE.name,
    status: 'mock',
    message: 'Institution database connected (mock). Configure API for live sync.',
    source: 'mock',
  };
}

export async function syncStudents(institutionId, filters = {}) {
  await new Promise((r) => setTimeout(r, 600));
  let students = [...INSTITUTION_STUDENTS];
  if (filters.department && filters.department !== 'All') {
    students = students.filter((s) => s.department === filters.department);
  }
  return {
    success: true,
    count: students.length,
    data: students.map(({ id, name, department, skillScore, placementReadiness, email }) => ({
      id, name, department, skillScore, placementReadiness, email,
    })),
    source: 'mock',
    syncedAt: new Date().toISOString(),
  };
}

export async function getStudentRecord(studentId) {
  await new Promise((r) => setTimeout(r, 300));
  const student = INSTITUTION_STUDENTS.find((s) => s.id === studentId);
  if (!student) return { success: false, error: 'Student not found' };
  return { success: true, data: student, source: 'mock' };
}

export default { connectInstitution, syncStudents, getStudentRecord };
