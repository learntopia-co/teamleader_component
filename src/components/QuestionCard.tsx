/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { Question, ScoreValue } from '../types.ts';
import { SCALE_OPTIONS } from '../data/questions.ts';

interface QuestionCardProps {
  question: Question;
  currentIndex: number; // 0~31
  totalCount: number; // 32
  selectedScore?: ScoreValue;
  onSelectScore: (score: ScoreValue) => void;
  onPrev: () => void;
  onNext: () => void;
  canPrev: boolean;
  canNext: boolean;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  currentIndex,
  totalCount,
  selectedScore,
  onSelectScore,
  onPrev,
  onNext,
  canPrev,
  canNext
}) => {
  const [highlightedValue, setHighlightedValue] = useState<ScoreValue | null>(null);

  // Reset highlight state whenever moving to a new question
  useEffect(() => {
    setHighlightedValue(null);
  }, [question.id]);

  const progressPercentage = Math.round(((currentIndex + 1) / totalCount) * 100);

  const handleScoreClick = (val: ScoreValue) => {
    setHighlightedValue(val);
    onSelectScore(val);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12">
      {/* Question Card Container */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden transition-all duration-200">
        {/* Top Progress Header */}
        <div className="border-b border-slate-100 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
              문항 {question.id}
            </span>
            <span className="text-xs text-slate-500 font-medium">
              / {totalCount}
            </span>
          </div>

          {/* Right Top Progress Percentage Requirement */}
          <div className="text-xs text-slate-500 font-medium flex items-center gap-1.5 tabular-nums">
            <span>진행률</span>
            <span className="text-blue-700 font-bold text-sm">{progressPercentage}%</span>
            <span className="text-slate-400">({currentIndex + 1} / {totalCount})</span>
          </div>
        </div>

        {/* Visual Progress Bar */}
        <div className="w-full bg-slate-100 h-1">
          <div
            className="bg-blue-600 h-1 transition-all duration-300"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>

        {/* Card Content Area */}
        <div className="p-6 sm:p-10">
          {/* Question Text */}
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug mb-8 min-h-[4rem] flex items-center">
            {question.text}
          </h2>

          {/* 5-Point Scale Selection Buttons */}
          <div className="space-y-2.5 mb-8">
            {SCALE_OPTIONS.map((opt) => {
              const isSelected = (highlightedValue === opt.value) || (!highlightedValue && selectedScore === opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleScoreClick(opt.value as ScoreValue)}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/70 text-blue-950 font-semibold shadow-xs ring-1 ring-blue-600'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {opt.value}
                    </span>
                    <span className="text-sm font-medium">{opt.label}</span>
                  </div>

                  {isSelected && (
                    <Check className="w-4 h-4 text-blue-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom Navigation Buttons */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onPrev}
              disabled={!canPrev}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
                canPrev
                  ? 'text-slate-700 hover:bg-slate-100 cursor-pointer'
                  : 'text-slate-300 cursor-not-allowed'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>이전 문항</span>
            </button>

            <span className="text-xs text-slate-500">
              선택 시 자동으로 다음 문항으로 넘어갑니다
            </span>

            <button
              type="button"
              onClick={onNext}
              disabled={!canNext}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
                canNext
                  ? 'text-blue-700 hover:bg-blue-50 cursor-pointer'
                  : 'text-slate-300 cursor-not-allowed'
              }`}
            >
              <span>다음 문항</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
