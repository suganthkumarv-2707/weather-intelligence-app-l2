import React from 'react';
import { WeatherIntelligence } from '../types';
import WeatherIcon from './WeatherIcon';
import { Sparkles, Shirt, AlertCircle, Compass, ThumbsUp, Activity } from 'lucide-react';

interface RecommendationPanelProps {
  intelligence: WeatherIntelligence;
}

export default function RecommendationPanel({ intelligence }: RecommendationPanelProps) {
  const score = intelligence.overallScore;

  // Score color evaluator
  const getScoreColor = (num: number) => {
    if (num >= 80) return 'text-emerald-500 border-emerald-500/20 bg-emerald-500/5';
    if (num >= 60) return 'text-teal-500 border-teal-500/20 bg-teal-500/5';
    if (num >= 40) return 'text-amber-500 border-amber-500/20 bg-amber-500/5';
    return 'text-rose-500 border-rose-500/20 bg-rose-500/5';
  };

  const getScoreStatusText = (num: number) => {
    if (num >= 80) return 'Highly Favorable';
    if (num >= 60) return 'Safe & Acceptable';
    if (num >= 40) return 'Mild Restrictions';
    return 'Adverse / Risky';
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl transition-all duration-300">
      
      {/* Title & Introduction */}
      <div className="border-b border-slate-100 dark:border-slate-800/80 pb-5 mb-6">
        <h2 className="text-xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Sparkles size={20} className="text-amber-500 animate-pulse" />
          Data-Driven Travel & Planning Intelligence
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Automated rule-based travel bulletins, sightseeing indices, and wardrobe planning.
        </p>
      </div>

      {/* Main Grid: Score Radial & Bulletin Summary */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch mb-6">
        
        {/* Radial Index Meter (Col Span 4) */}
        <div className="md:col-span-4 bg-slate-50/50 dark:bg-slate-800/10 border border-slate-100 dark:border-slate-850 rounded-2xl p-6 flex flex-col items-center justify-center text-center">
          <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-4">
            Travel Stability Score
          </span>
          
          <div className="relative flex items-center justify-center w-28 h-28">
            {/* SVG Circle Track */}
            <svg className="absolute w-full h-full transform -rotate-90">
              <circle
                cx="56"
                cy="56"
                r="46"
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="56"
                cy="56"
                r="46"
                className={`transition-all duration-1000 ${
                  score >= 80 ? 'stroke-emerald-500' : score >= 60 ? 'stroke-teal-500' : score >= 40 ? 'stroke-amber-500' : 'stroke-rose-500'
                }`}
                strokeWidth="8"
                strokeDasharray={2 * Math.PI * 46}
                strokeDashoffset={2 * Math.PI * 46 * (1 - score / 100)}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>
            <div className="flex flex-col items-center justify-center">
              <span className="text-3xl font-black text-slate-850 dark:text-slate-100 tracking-tighter">
                {score}%
              </span>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                INDEX
              </span>
            </div>
          </div>

          <div className={`mt-4 px-3 py-1.5 rounded-full border text-xs font-bold ${getScoreColor(score)}`}>
            {getScoreStatusText(score)}
          </div>
        </div>

        {/* Intelligence bulletin (Col Span 8) */}
        <div className="md:col-span-8 bg-slate-50/50 dark:bg-slate-800/10 border border-slate-100 dark:border-slate-850 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 mb-2.5">
              <ThumbsUp size={16} className="text-blue-500" />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                Automated Meteorological Advisory
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 leading-relaxed">
              {intelligence.travelRecommendation}
            </p>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-150 dark:border-slate-800/50 flex items-start gap-3">
            <AlertCircle size={16} className="text-blue-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Indices computed dynamically using humidity, wind force, precipitation sum forecasts, and diurnal-nocturnal thermal variances.
            </p>
          </div>
        </div>
      </div>

      {/* Wardrobe Planner Box */}
      <div className="bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/10 rounded-2xl p-5 mb-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="p-3 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-xl flex-shrink-0">
          <Shirt size={24} id="wardrobe-hanger-icon" />
        </div>
        <div>
          <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider block mb-1">
            Wardrobe & Prep Advisory
          </span>
          <p className="text-sm text-slate-700 dark:text-slate-200 font-medium leading-relaxed">
            {intelligence.wardrobe}
          </p>
        </div>
      </div>

      {/* Category List & Rating Blocks */}
      <div>
        <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-3.5">
          Detailed Safety & Suitability Ratings
        </span>

        <div className="space-y-3">
          {intelligence.activities.map((act) => (
            <div
              key={act.title}
              className={`p-4 rounded-2xl border ${act.colorClass} flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors`}
              id={`suitability-row-${act.title.toLowerCase().replace(/\s+/g, '-')}`}
            >
              {/* Left Column: Metric description */}
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm text-slate-800 dark:text-slate-200">
                    {act.title}
                  </span>
                  <span className="text-[10px] uppercase font-extrabold px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-black/5 dark:border-white/5 tracking-wider">
                    {act.status}
                  </span>
                </div>
                <p className="text-xs text-slate-650 dark:text-slate-350 leading-relaxed mt-1">
                  {act.message}
                </p>
              </div>

              {/* Right Column: Visual percentage-bar rating */}
              <div className="flex items-center gap-3 w-full sm:w-48 flex-shrink-0">
                <div className="flex-1 bg-slate-200 dark:bg-slate-850 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-1000"
                    style={{
                      width: `${act.rating * 10}%`,
                      backgroundColor: 
                        act.status === 'excellent' ? '#10b981' : 
                        act.status === 'good' ? '#14b8a6' : 
                        act.status === 'moderate' ? '#f59e0b' : '#f43f5e'
                    }}
                  />
                </div>
                <span className="font-extrabold text-xs text-slate-850 dark:text-slate-100 min-w-[42px] text-right">
                  {act.rating.toFixed(1)} / 10
                </span>
              </div>

            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
