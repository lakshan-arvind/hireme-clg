import React from 'react';
import {
  TrendingUp, BarChart3, Users, Briefcase, Award, Sparkles, CheckCircle2
} from 'lucide-react';
import { INDUSTRY_ANALYTICS } from '../../../data/companyMockData';

export default function IndustryAnalytics() {
  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-7 h-7 text-indigo-500" /> Industry Recruitment Analytics
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time candidate pipeline conversion rates, top skills demanded & hiring trend metrics
          </p>
        </div>
      </div>

      {/* Grid: Pipeline Distribution & Top Skills Demanded */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Candidate Pipeline Distribution Bar Chart */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-500" /> Recruitment Funnel Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Total applicants progressing through hiring stages</p>
          </div>

          <div className="space-y-4">
            {INDUSTRY_ANALYTICS.pipelineDistribution.map((item) => {
              const percentage = Math.round((item.count / 142) * 100);
              return (
                <div key={item.stage} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-800 dark:text-slate-200">{item.stage}</span>
                    <span className="text-indigo-600 dark:text-indigo-400">{item.count} Candidates ({percentage}%)</span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Skills Demanded */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" /> Top Skills Demanded in Applicants
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Skill frequency matched across job postings</p>
          </div>

          <div className="space-y-4">
            {INDUSTRY_ANALYTICS.topSkillsDemanded.map((sk) => (
              <div key={sk.skill} className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-800 dark:text-slate-200">{sk.skill}</span>
                  <span className="text-emerald-600 dark:text-emerald-400">{sk.demand}% Demand Index</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 transition-all duration-500"
                    style={{ width: `${sk.demand}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Monthly Hiring Trends */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-500" /> Monthly Placement & Hire Trends
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Successful hires per month in 2026</p>
        </div>

        <div className="grid grid-cols-5 gap-4 text-center">
          {INDUSTRY_ANALYTICS.hiringTrends.map((trend) => (
            <div key={trend.month} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
              <span className="text-xs font-extrabold uppercase text-slate-400">{trend.month} 2026</span>
              <p className="text-2xl font-black text-indigo-600 dark:text-indigo-400">{trend.hires} Hires</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
