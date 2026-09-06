/**
 * aiInterviewEngine.js
 * Conversational AI Mock Interview Engine & Question Generator for HireMe.
 * Designed to be replaced by live LLM / WebRTC AI voice service.
 */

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

export const INTERVIEW_STAGES = [
  { id: 'intro', name: 'Background & Resume Briefing' },
  { id: 'tech', name: 'Technical Depth & Architecture' },
  { id: 'problem', name: 'Problem Solving & System Design' },
  { id: 'behavioral', name: 'Behavioral & Leadership (STAR)' },
  { id: 'culture', name: 'Company Fit & Wrap-up' }
];

export function generateInitialInterviewQuestion(company = 'Google', role = 'AI/ML Engineer', candidateName = 'Rahul') {
  return {
    stageIndex: 0,
    stageName: INTERVIEW_STAGES[0].name,
    aiText: `Hello ${candidateName}! Welcome to your technical interview for the ${role} position at ${company}. I'm your AI Lead Interviewer today. To start off, please introduce yourself and walk me through a major project on your resume—specifically how you designed the core system architecture.`,
    suggestedTopics: ['Core Tech Stack', 'System Architecture', 'Impact Metrics']
  };
}

export function generateAIFollowUpResponse(previousQuestion, studentAnswer, currentTurnIndex, company = 'Google', role = 'AI/ML Engineer') {
  const nextStageIndex = Math.min(Math.floor(currentTurnIndex / 1.5), INTERVIEW_STAGES.length - 1);
  const currentStage = INTERVIEW_STAGES[nextStageIndex];

  const lowerAns = (studentAnswer || '').toLowerCase();

  let aiFeedbackCommentary = '';
  let nextQuestionText = '';

  if (currentTurnIndex === 1) {
    aiFeedbackCommentary = `Thank you for sharing that overview! I noticed your focus on modular microservices and backend API design.`;
    nextQuestionText = `Let's dive deeper into Technical Architecture for ${role} at ${company}. Suppose your service experiences a sudden 10x spike in API traffic. How would you design your caching and database query strategies to maintain sub-100ms latency?`;
  } else if (currentTurnIndex === 2) {
    aiFeedbackCommentary = `Great explanation on caching layers and connection pooling!`;
    nextQuestionText = `Now let's test Problem Solving & Algorithmic trade-offs. In your experience with Python & PyTorch, how do you handle memory bottlenecks when training or serving large Transformer models? Mention techniques like quantization or gradient accumulation.`;
  } else if (currentTurnIndex === 3) {
    aiFeedbackCommentary = `Solid technical depth on model optimization and memory efficiency.`;
    nextQuestionText = `Moving to Behavioral & STAR method: Tell me about a time you encountered a severe bug or system outage right before a project delivery. What steps did you take to diagnose the root cause, and how did you collaborate with your team?`;
  } else if (currentTurnIndex === 4) {
    aiFeedbackCommentary = `Excellent STAR response showing ownership, methodical troubleshooting, and clear communication.`;
    nextQuestionText = `Finally, regarding ${company}'s engineering culture: Why do you specifically want to build your career at ${company} as a ${role}, and what domain of AI/ML are you most eager to pioneer here?`;
  } else {
    aiFeedbackCommentary = `Thank you ${studentAnswer.split(' ')[0] || 'candidate'}! That concludes all our interview technical & behavioral modules.`;
    nextQuestionText = `I have logged all your responses and performance metrics across technical accuracy, problem solving, and communication. Click 'Complete & Analyze Interview' to view your AI evaluation report.`;
  }

  return {
    stageIndex: nextStageIndex,
    stageName: currentStage.name,
    aiFeedbackCommentary,
    aiText: nextQuestionText,
    isComplete: currentTurnIndex >= 5
  };
}

export function evaluateInterviewPerformance(conversationLog = [], company = 'Google', role = 'AI/ML Engineer') {
  const turnsCount = conversationLog.length;

  return {
    candidateName: 'Rahul Sharma',
    company,
    role,
    evaluatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    overallScore: 88,
    scoreBreakdown: {
      technicalKnowledge: 90,
      problemSolving: 86,
      domainKnowledge: 88,
      communication: 92,
      behavioralSTAR: 85,
      logicalReasoning: 89
    },
    keyStrengths: [
      'Strong articulation of PyTorch & FastAPI microservice architecture',
      'Effective application of STAR method in behavioral scenarios',
      'Solid understanding of database caching and latency optimization',
      'Clear, professional communication style'
    ],
    areasForImprovement: [
      'Elaborate further on distributed system failover edge cases',
      'Deepen hands-on exposure to Kubernetes container orchestration'
    ],
    verdict: 'Strong Recommendation — Pass to Hiring Manager Round',
    recommendationBadge: 'Top 10% Candidate Performance'
  };
}
