import React from 'react';
import CareerImprovementPath from './CareerImprovementPath';

export default function PersonalizedLearning({ setCurrentPage }) {
  return (
    <div className="space-y-6">
      <CareerImprovementPath setCurrentPage={setCurrentPage} />
    </div>
  );
}
