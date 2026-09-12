/**
 * Client-side job assessment for demo / offline (mirrors backend shape).
 */

const MCQ_BANK = [
  { q: 'Which hook manages React component state?', options: ['useEffect', 'useState', 'useMemo', 'useRef'], answer: 1 },
  { q: 'REST APIs typically use which protocol?', options: ['FTP', 'HTTP/HTTPS', 'SMTP', 'SSH'], answer: 1 },
  { q: 'What does `*args` capture in Python?', options: ['Keyword args', 'Variable positional args', 'Globals', 'Class attrs'], answer: 1 },
];

const CODING = [
  {
    question: 'Write a function `two_sum(nums, target)` that returns indices of two numbers adding to target.',
    hint: 'Use a hash map to store seen values.',
    starter_code: 'def two_sum(nums, target):\n    # Your code here\n    pass\n',
  },
  {
    question: 'Implement `is_palindrome(s)` returning True if the string reads the same forwards and backwards.',
    hint: 'Compare characters from both ends.',
    starter_code: 'def is_palindrome(s):\n    # Your code here\n    pass\n',
  },
];

const IV_TEMPLATES = [
  'Explain a recent project where you applied {skill}. What challenges did you face?',
  'How would you design a scalable system for {skill}-based applications?',
  'Describe your experience with {skill} and how it relates to this {role} role.',
];

export function mockGenerateJobAssessment(opportunity) {
  const skills = opportunity?.skills?.length ? opportunity.skills : ['Python', 'React', 'Communication'];
  const title = opportunity?.title || 'Software Engineer';
  const primary = skills[0];

  const mcq = MCQ_BANK.map((item, i) => ({
    id: `mcq_${i + 1}`,
    question: item.q,
    options: item.options,
    correct_index: item.answer,
    skill: primary,
  }));

  const coding = CODING.map((item, i) => ({
    id: `code_${i + 1}`,
    question: item.question,
    hint: item.hint,
    skill: primary,
    starter_code: item.starter_code,
  }));

  const interview = skills.slice(0, 3).map((skill, i) => ({
    id: `iv_${i + 1}`,
    question: IV_TEMPLATES[i % IV_TEMPLATES.length].replace('{skill}', skill).replace('{role}', title),
    skill,
    type: 'behavioral_technical',
  }));

  return { mcq, coding, interview, total_questions: mcq.length + coding.length + interview.length };
}

function scoreMcq(questions, answers) {
  let correct = 0;
  const details = questions.map((q) => {
    const ans = answers[q.id];
    const ok = ans !== undefined && Number(ans) === q.correct_index;
    if (ok) correct += 1;
    return { id: q.id, question: q.question, correct: ok };
  });
  const score = questions.length ? Math.round((correct / questions.length) * 100) : 0;
  return { score, details };
}

function scoreCoding(questions, answers) {
  let earned = 0;
  const details = questions.map((q) => {
    const code = (answers[q.id] || '').trim();
    const qScore = code.length > 20 ? Math.min(100, 40 + code.length / 2) : 25;
    if (code.length > 20) earned += qScore / 100;
    return { id: q.id, question: q.question, score: qScore, feedback: qScore >= 60 ? 'Good attempt' : 'Add more complete logic' };
  });
  const score = questions.length ? Math.round((earned / questions.length) * 100) : 0;
  return { score, details };
}

function scoreInterview(questions, answers) {
  let earned = 0;
  const details = questions.map((q) => {
    const text = (answers[q.id] || '').trim();
    const words = text.split(/\s+/).filter(Boolean).length;
    const qScore = Math.min(100, 30 + words * 3);
    earned += qScore / 100;
    return {
      id: q.id,
      question: q.question,
      score: qScore,
      feedback: qScore >= 70 ? 'Detailed response' : 'Expand with specific examples',
    };
  });
  const score = questions.length ? Math.round((earned / questions.length) * 100) : 0;
  return { score, details };
}

export function mockEvaluateJobAssessment(assessment, answers, opportunity) {
  const mcq = scoreMcq(assessment.mcq || [], answers.mcq || {});
  const coding = scoreCoding(assessment.coding || [], answers.coding || {});
  const interview = scoreInterview(assessment.interview || [], answers.interview || {});
  const overall = Math.round(mcq.score * 0.35 + coding.score * 0.35 + interview.score * 0.3);
  const eligible = overall >= 65;

  const strengths = [];
  const improvements = [];
  if (mcq.score >= 70) strengths.push('Strong theoretical knowledge in core skills');
  else improvements.push('Review fundamental concepts via MCQ practice');
  if (coding.score >= 70) strengths.push('Solid coding problem-solving approach');
  else improvements.push('Practice coding challenges on platforms like LeetCode');
  if (interview.score >= 70) strengths.push('Clear communication of technical experience');
  else improvements.push('Prepare STAR-format answers for behavioral questions');

  const report = {
    overall_score: overall,
    eligible,
    eligibility_threshold: 65,
    section_scores: { mcq: mcq.score, coding: coding.score, interview: interview.score },
    details: { mcq: mcq.details, coding: coding.details, interview: interview.details },
    strengths,
    improvements,
    recommendation: eligible
      ? 'Candidate meets job requirements. Recommended for company application.'
      : 'Candidate needs improvement before applying. Focus on skill gaps identified.',
    performance_summary: `Scored ${overall}% overall (MCQ: ${mcq.score}%, Coding: ${coding.score}%, Interview: ${interview.score}%).`,
    verified_skills: opportunity?.skills || ['Python'],
    improvement_areas_for_opportunities: improvements.map((line) => ({
      area: `Skill: ${line}`,
      current_level: `${Math.max(40, overall - 10)}%`,
      target_level: '75%',
      impact: `Important for ${opportunity?.title || 'this role'}`,
      recommended_actions: [line],
    })),
  };

  report.ai_learning_summary =
    `You scored ${overall}% for ${opportunity?.title || 'this role'} at ${opportunity?.company || 'the company'}. ` +
    `Strengths: ${strengths.join('; ') || '—'}. ` +
    `Focus next: ${improvements.join('; ') || '—'}. ` +
    'Review the learning roadmap below and sync updates to your Skill Gaps and Skill Profile pages.';
  report.narrative = report.ai_learning_summary;
  report.ai_narrative = report.performance_summary;

  const gaps = [];
  Object.entries(report.section_scores).forEach(([key, val]) => {
    if (val < 75) {
      const labels = { mcq: 'Technical fundamentals', coding: 'Coding & problem solving', interview: 'Communication & interview depth' };
      gaps.push({
        skill: labels[key] || key,
        required: 75,
        current: val,
        gap: 75 - val,
        severity: 75 - val >= 20 ? 'critical' : 75 - val >= 10 ? 'moderate' : 'low',
        impact: 'Affects screening for similar roles',
        recommendation: `Targeted practice for ${labels[key] || key}`,
        course_url: '',
        source: 'assessment_section',
      });
    }
  });
  report.skill_gaps = gaps;
  report.skill_profile_update = {
    technical: [{ name: 'Job assessment (MCQ)', level: mcq.score, verified: true, source: 'job_assessment' }],
    soft: [{ name: 'Interview communication', level: interview.score, verified: true, source: 'job_assessment' }],
    domain: [{ name: 'Coding sandbox', level: coding.score, verified: true, source: 'job_assessment' }],
  };
  report.structured_insights = {
    readiness_level: eligible ? 'Eligible to apply' : 'Build skills before re-applying',
    priority_learning: gaps.map((g) => g.skill).slice(0, 5),
    job_title: opportunity?.title,
    company: opportunity?.company,
  };
  report.learning_roadmap = gaps.map((g) => ({
    skill: g.skill,
    severity: g.severity,
    gap_points: g.gap,
    action: g.recommendation,
    course_url: g.course_url,
  }));

  return report;
}
