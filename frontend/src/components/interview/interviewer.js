import ariaPhoto from '../../assets/interview/aria-mitchell.jpg';

/** Aria — the one AI interviewer used by every interview on HireMe (mirrors backend/app/services/interviewer.py). */
export const INTERVIEWER = {
  name: 'Aria Mitchell',
  title: 'Senior Talent Partner, HireMe',
  photo: ariaPhoto,
};

export const INTERVIEW_STAGES = [
  { id: 'intro', label: 'Introduction' },
  { id: 'background', label: 'Background' },
  { id: 'technical', label: 'Technical depth' },
  { id: 'behavioral', label: 'Behavioural' },
  { id: 'closing', label: 'Motivation & wrap-up' },
];

export function stageLabel(id) {
  return INTERVIEW_STAGES.find((s) => s.id === id)?.label || '';
}
