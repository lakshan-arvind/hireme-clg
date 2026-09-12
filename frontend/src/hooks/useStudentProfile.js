import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { STUDENT } from '../data/studentMockData';

function buildInitials(name) {
  return (name || '')
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

/**
 * Merges authenticated user fields with demo dashboard defaults.
 */
export function useStudentProfile() {
  const { user } = useAuth();

  return useMemo(() => {
    const name = user?.name?.trim() || STUDENT.name;
    const college =
      user?.college ||
      user?.institution_name ||
      user?.institution ||
      STUDENT.college;

    return {
      ...STUDENT,
      id: user?.id ?? STUDENT.id,
      name,
      email: user?.email || STUDENT.email,
      college,
      degree: user?.degree || STUDENT.degree,
      cgpa: user?.cgpa || STUDENT.cgpa,
      initials: buildInitials(name),
    };
  }, [user]);
}

export default useStudentProfile;
