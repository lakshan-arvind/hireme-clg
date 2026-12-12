/**
 * The signed-in student's profile, normalised for display. Missing fields stay
 * empty (never filled with sample data) so the UI can show "Not added yet".
 */
export function mergeStudentDisplay(user) {
  const u = user || {};
  return {
    id: u.id || '',
    name: u.name || '',
    email: u.email || '',
    phone: u.phone || '',
    location: u.location || '',
    linkedin: u.linkedin || '',
    github: u.github || '',
    portfolio: u.portfolio || '',
    college: u.college || u.institution_name || '',
    degree: u.degree || '',
    year: u.year || '',
    semester: u.semester || '',
    cgpa: u.cgpa || '',
    branch: u.branch || '',
    rollNo: u.roll_no || '',
    skills: Array.isArray(u.skills) ? u.skills : [],
    profileCompleteness: Number(u.profileCompleteness) || 0,
    careerGoal: u.career_goal || '',
    avatar: u.avatar || null,
  };
}

export function studentFirstName(user) {
  const name = (user?.name || '').trim();
  return name.split(/\s+/)[0] || 'there';
}
