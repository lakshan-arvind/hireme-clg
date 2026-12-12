import React from 'react';
import { Info } from 'lucide-react';

const TEXT = {
  interview: 'Aria is an AI interviewer. Your answers are scored by AI on content only (relevance, specific detail, your own contribution, clarity), never on emotion, personality, accent or appearance.',
  report: 'This report was produced with AI and automated checks, which can be wrong. Scores judge the content of your answers only, never emotion or personality. Proctoring flags are reviewed by a person, and hiring decisions are made by people.',
};

/** M9: AI disclaimer shown on the interview and the reports. */
export default function AiDisclaimer({ kind = 'report', className = '' }) {
  return (
    <p data-testid={`ai-disclaimer-${kind}`} className={`flex items-start gap-1.5 text-[11px] text-subtext ${className}`}>
      <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" /> {TEXT[kind]}
    </p>
  );
}
