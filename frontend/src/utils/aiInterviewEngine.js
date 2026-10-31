/**
 * aiInterviewEngine.js
 * Conversational AI Mock Interview Engine & Question Generator for HireMe.
 * Designed to be replaced by live LLM / WebRTC AI voice service.
 */
import { INTERVIEWER, INTERVIEW_STAGES, stageLabel } from '../components/interview/interviewer';


export function generateQuizQuestions(company = 'Google', role = 'AI/ML Engineer') {
  return [
    {
      id: 1,
      category: 'Technical',
      question: `In PyTorch, what is the primary purpose of calling optimizer.zero_grad() before loss.backward()?`,
      options: [
        'To clear accumulated gradients from previous iteration loops',
        'To reset learning rate to initial default hyperparameter',
        'To release GPU memory allocated for model parameters',
        'To normalize loss values across mini-batch samples'
      ],
      correctAnswer: 0,
      explanation: 'In PyTorch, gradients accumulate by default during backward passes. zero_grad() prevents gradient accumulation across separate training steps.'
    },
    {
      id: 2,
      category: 'Domain & Architecture',
      question: `Which architectural pattern is most effective for serving high-throughput real-time AI inference at ${company}?`,
      options: [
        'Asynchronous Batch Microservices with TensorRT execution engine',
        'Monolithic Synchronous REST API with single GPU worker thread',
        'Polling File Storage queue with direct DB write loops',
        'Static Edge Caching with zero model reloading capability'
      ],
      correctAnswer: 0,
      explanation: 'Asynchronous batching with optimized runtime engines like TensorRT maximizes GPU utilization and handles high query volumes with minimal latency.'
    },
    {
      id: 3,
      category: 'Problem Solving & Logic',
      question: `Given a dataset of 10M records with 99% class imbalance, which evaluation metric is LEAST informative for model performance?`,
      options: [
        'Overall Classification Accuracy',
        'Precision-Recall AUC (PR-AUC)',
        'F1 Score (Macro)',
        'ROC-AUC Score'
      ],
      correctAnswer: 0,
      explanation: 'Overall accuracy is misleading on highly imbalanced data (e.g. predicting majority class always gives 99% accuracy but fails on positive cases).'
    },
    {
      id: 4,
      category: 'Aptitude & Systems',
      question: `If a microservice latency increases from 20ms to 200ms when database connections reach 80% capacity, what is the primary bottleneck?`,
      options: [
        'Connection pool starvation and query queuing overhead',
        'CPU clock speed throttling on application server',
        'DNS resolution timeout on client side',
        'HTTP header chunking compression failure'
      ],
      correctAnswer: 0,
      explanation: 'Near-capacity connection pools cause requests to block waiting for available database handles, inflating latency exponentially.'
    },
    {
      id: 5,
      category: 'Behavioral (STAR)',
      question: `When facing a critical production deadline with 2 unverified features, what is the best engineering decision?`,
      options: [
        'Decouple non-essential features, deploy verified core logic, and communicate timeline transparently',
        'Ship all unverified features immediately to meet deadline without testing',
        'Cancel release without notifying stakeholders',
        'Rewrite core framework from scratch overnight'
      ],
      correctAnswer: 0,
      explanation: 'Prioritizing core stability, feature flagging experimental paths, and transparent stakeholder communication is standard engineering practice.'
    },
    {
      id: 6,
      category: 'Resume-based',
      question: `In your HireMatch AI project, how did you handle vector embedding search latency across 10,000+ candidate profiles?`,
      options: [
        'Utilized FAISS index indexing with cosine distance similarity scaling',
        'Performed linear regex string comparison on every request',
        'Stored vectors in plain text CSV files without indexing',
        'Offloaded vector calculation to client browser JavaScript'
      ],
      correctAnswer: 0,
      explanation: 'FAISS (Facebook AI Similarity Search) provides fast approximate nearest neighbor indexing suited for high-dimensional vector embeddings.'
    }
  ];
}


/* ─────────────────────────────────────────────────────────────────
   Offline interviewer — a browser copy of backend/app/services/interviewer.py,
   used in demo mode or when the API is unreachable so Aria behaves the same.
───────────────────────────────────────────────────────────────── */

export { INTERVIEW_STAGES };

const INTRO_QUESTION = 'Could you please introduce yourself — your background, what you are studying or working on, and what you enjoy building?';
const TECH_TERMS = [
  'python', 'java', 'javascript', 'typescript', 'react', 'node', 'fastapi', 'django', 'flask', 'sql',
  'postgres', 'mongodb', 'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'machine learning', 'deep learning',
  'pytorch', 'tensorflow', 'nlp', 'data science', 'pandas', 'rest', 'api', 'microservices', 'c++', 'go',
  'html', 'css', 'git', 'linux', 'devops', 'ci/cd', 'spring', 'android', 'flutter', 'excel', 'power bi',
];
const STAR_WORDS = ['situation', 'task', 'action', 'result', 'challenge', 'team', 'led', 'resolved', 'learned', 'outcome'];
const READY_THRESHOLD = 70;

const firstName = (name) => (name || '').trim().split(' ')[0] || 'there';
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function openingLine(candidateName, role, company = '') {
  return `Hello ${firstName(candidateName)}, welcome, and thank you for joining me today. `
    + `I'm ${INTERVIEWER.name}, a senior talent partner here at HireMe, and I'll be interviewing you `
    + `for the ${role || 'software engineering'} role${company ? ` at ${company}` : ''}. `
    + "Think of this as a real interview: I'll ask you a few questions and follow up on what you tell me. "
    + "You can answer by speaking or by typing. Let's begin.";
}

function mentionedTerms(answer, skills = []) {
  const found = [];
  [...skills, ...TECH_TERMS].forEach((term) => {
    const t = String(term).trim();
    if (!t || found.some((f) => f.term.toLowerCase() === t.toLowerCase())) return;
    const m = answer.match(new RegExp(`(?<![a-z])${escapeRe(t)}(?![a-z])`, 'i'));
    if (m) found.push({ at: m.index, term: m[0] });
  });
  // Quote terms in the order the candidate said them.
  return found.sort((a, b) => a.at - b.at).map((f) => f.term);
}

function acknowledge(answer, candidateName) {
  const words = answer.split(/\s+/).filter(Boolean).length;
  if (words < 12) return `Thanks, ${firstName(candidateName)}.`;
  if (/\d/.test(answer)) return 'Thank you — I like that you backed that up with concrete numbers.';
  if (words > 60) return "Thank you, that's a detailed answer.";
  return `Thank you for sharing that, ${firstName(candidateName)}.`;
}

function nextQuestion(stage, answer, skills, role, company) {
  const terms = mentionedTerms(answer, skills);
  const short = answer.split(/\s+/).filter(Boolean).length < 12;
  const focus = terms[0] || skills[0] || 'your main technical skill';
  if (stage === 'background') {
    if (short) return "Could you tell me a bit more about yourself — for example, a project or experience you're proud of and what your role in it was?";
    if (terms.length) return `You mentioned ${terms.slice(0, 2).join(', ')}. Can you walk me through a project where you used ${terms[0]} — what problem were you solving and what did you build?`;
    return "That's a good overview. Which project or experience best represents your skills, and what exactly was your contribution?";
  }
  if (stage === 'technical') {
    return `Let's go a little deeper on ${focus}. Suppose something you built with ${focus} became slow or started failing for real users — how would you find the cause, and what would you change?`;
  }
  if (stage === 'behavioral') {
    return 'Tell me about a time something went wrong in a project or a team — a missed deadline, a bug, or a disagreement. What was the situation, what did you do, and what was the result?';
  }
  return `Finally, why are you interested in this ${company ? `${role} role at ${company}` : `${role} role`}, and where do you see yourself growing in the next two years?`;
}

export function scoreAnswer(answer) {
  const words = answer.split(/\s+/).filter(Boolean).length;
  // ~25 words of substance ≈ 65, 50+ words ≈ 90, before bonuses for specifics.
  let score = 40 + Math.min(words, 50);
  if (/\d/.test(answer)) score += 8;
  if (STAR_WORDS.some((w) => answer.toLowerCase().includes(w))) score += 7;
  score = Math.max(20, Math.min(95, Math.round(score)));
  const strengths = [];
  const improvements = [];
  if (words >= 40) strengths.push('Detailed, well-developed answer');
  else improvements.push('Expand your answer with a concrete example');
  if (/\d/.test(answer)) strengths.push('Used measurable results');
  else improvements.push('Quantify impact (numbers, time saved, users)');
  return { overall_score: score, strengths, improvements };
}

function payload(transcript, acknowledgement, question, completed) {
  const answered = transcript.filter((t) => t.score != null).length;
  const stage = transcript.length ? transcript[transcript.length - 1].stage : 'intro';
  return {
    interviewer: { name: INTERVIEWER.name, title: INTERVIEWER.title },
    acknowledgement,
    question,
    tts_text: [acknowledgement, question].filter(Boolean).join(' '),
    stage,
    stage_label: stageLabel(stage),
    turn: Math.min(answered + (completed ? 0 : 1), INTERVIEW_STAGES.length),
    total_turns: INTERVIEW_STAGES.length,
    completed,
  };
}

/** Advance an offline interview. Mutates `transcript` like the backend does. */
export function nextInterviewTurn(transcript, answer, { candidateName, role, company = '', skills = [] }) {
  if (!transcript.length) {
    transcript.push({ stage: 'intro', question: INTRO_QUESTION, answer: '', score: null });
    return payload(transcript, openingLine(candidateName, role, company), INTRO_QUESTION, false);
  }
  const current = transcript[transcript.length - 1];
  const text = (answer || '').trim();
  if (!text) return payload(transcript, '', current.question, false);

  const evaluation = scoreAnswer(text);
  Object.assign(current, {
    answer: text, score: evaluation.overall_score, strengths: evaluation.strengths, improvements: evaluation.improvements,
  });
  const answered = transcript.filter((t) => t.score != null).length;
  if (answered >= INTERVIEW_STAGES.length) {
    return payload(
      transcript,
      `Thank you, ${firstName(candidateName)} — that brings us to the end of the interview. I enjoyed our conversation. I'm putting your performance report together now.`,
      '',
      true,
    );
  }
  const stage = INTERVIEW_STAGES[answered].id;
  const question = nextQuestion(stage, text, skills, role, company);
  transcript.push({ stage, question, answer: '', score: null });
  return payload(transcript, acknowledge(text, candidateName), question, false);
}

/** Same shape as the backend's build_interview_report. */
export function buildInterviewReport(transcript, { candidateName, role, company = '' }) {
  const byStage = {};
  transcript.filter((t) => t.score != null).forEach((t) => { byStage[t.stage] = t; });
  const scores = Object.values(byStage).map((t) => t.score);
  const overall = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const stageScore = (...ids) => {
    const vals = ids.filter((id) => byStage[id]).map((id) => byStage[id].score);
    return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : overall;
  };
  const uniq = (arr) => [...new Set(arr)].slice(0, 5);
  const ready = overall >= READY_THRESHOLD;
  return {
    candidateName,
    interviewer: { name: INTERVIEWER.name, title: INTERVIEWER.title },
    company: company || 'HireMe',
    role,
    evaluatedAt: 'Just now',
    overallScore: overall,
    isReady: ready,
    verdictTitle: `${ready ? 'Ready' : 'Not yet ready'} for ${`${company} ${role}`.trim()} interviews`,
    verdictExplanation: `${INTERVIEWER.name} scored your answers across ${scores.length} interview stages for an overall ${overall}%. `
      + (ready
        ? 'You communicated clearly and backed up your points — keep it up.'
        : `Aim for ${READY_THRESHOLD}%+ by giving specific examples, explaining your own role, and quantifying results.`),
    scoreBreakdown: {
      technicalKnowledge: stageScore('technical'),
      problemSolving: stageScore('technical', 'behavioral'),
      communication: overall,
      domainKnowledge: stageScore('background', 'technical'),
      behavioralSTAR: stageScore('behavioral'),
      roleReadiness: stageScore('closing', 'intro'),
    },
    keyStrengths: uniq(Object.values(byStage).flatMap((t) => t.strengths || [])).length
      ? uniq(Object.values(byStage).flatMap((t) => t.strengths || []))
      : ['Completed every stage of the interview'],
    areasForImprovement: uniq(Object.values(byStage).flatMap((t) => t.improvements || [])).length
      ? uniq(Object.values(byStage).flatMap((t) => t.improvements || []))
      : ['Keep practising with new roles to stay sharp'],
    skillMatrixComparison: INTERVIEW_STAGES.filter((s) => byStage[s.id]).map((s) => {
      const current = byStage[s.id].score;
      const gap = READY_THRESHOLD - current;
      return {
        skill: s.label,
        current,
        required: READY_THRESHOLD,
        status: gap <= 0 ? 'Exceeds' : gap <= 10 ? 'Near Match' : gap <= 20 ? 'Moderate Gap' : 'Critical Gap',
        ...(gap > 10 ? { impact: `Strengthen this before your next ${role} interview` } : {}),
      };
    }),
    transcript: transcript.filter((t) => t.score != null).map(({ stage, question, answer, score }) => ({ stage, question, answer, score })),
  };
}
