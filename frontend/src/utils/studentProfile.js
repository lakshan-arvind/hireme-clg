import { STUDENT } from '../data/studentMockData';

/** Merge logged-in user with demo defaults for student UI. */
export function mergeStudentDisplay(user) {
  const careerGoal = {
    ...STUDENT.careerGoal,
    ...(user?.career_goal ? { role: user.career_goal } : {}),
  };
  return {
    id: user?.id || STUDENT.id,
    name: user?.name || STUDENT.name,
    email: user?.email || STUDENT.email,
    phone: user?.phone || STUDENT.phone,
    location: user?.location || STUDENT.location,
    linkedin: user?.linkedin || STUDENT.linkedin,
    github: user?.github || STUDENT.github,
    portfolio: user?.portfolio || STUDENT.portfolio,
    college: user?.college || user?.institution_name || STUDENT.college,
    degree: user?.degree || STUDENT.degree,
    year: user?.year || STUDENT.year,
    semester: user?.semester || STUDENT.semester,
    cgpa: user?.cgpa || STUDENT.cgpa,
    branch: user?.branch || STUDENT.branch,
    rollNo: user?.roll_no || STUDENT.rollNo,
    profileCompleteness: user?.profileCompleteness ?? STUDENT.profileCompleteness,
    employabilityScore: user?.employabilityScore ?? STUDENT.employabilityScore,
    careerGoal,
    avatar: user?.avatar ?? STUDENT.avatar,
  };
}

export function studentFirstName(user) {
  const name = mergeStudentDisplay(user).name;
  return name.split(' ')[0] || name;
}
