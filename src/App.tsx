/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Header } from './components/Header.tsx';
import { Footer } from './components/Footer.tsx';
import { LearnerIntro } from './components/LearnerIntro.tsx';
import { QuestionCard } from './components/QuestionCard.tsx';
import { ResultReport } from './components/ResultReport.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { AdminLoginModal } from './components/AdminLoginModal.tsx';
import { QUESTIONS } from './data/questions.ts';
import { calculateAssessmentResult } from './utils/scoring.ts';
import { ScoreValue, AssessmentResult } from './types.ts';

export default function App() {
  const [currentTab, setCurrentTab] = useState<'learner' | 'admin'>('learner');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Learner State
  const [learnerStep, setLearnerStep] = useState<'intro' | 'question' | 'result'>('intro');
  const [learnerName, setLearnerName] = useState('');
  const [learnerDept, setLearnerDept] = useState('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, ScoreValue>>({});
  const [currentResult, setCurrentResult] = useState<AssessmentResult | null>(null);

  // Handle Tab Change
  const handleTabChange = (tab: 'learner' | 'admin') => {
    if (tab === 'admin') {
      if (!isAdminLoggedIn) {
        setIsLoginModalOpen(true);
      } else {
        setCurrentTab('admin');
      }
    } else {
      setCurrentTab('learner');
    }
  };

  const handleAdminLoginSuccess = () => {
    setIsAdminLoggedIn(true);
    setIsLoginModalOpen(false);
    setCurrentTab('admin');
  };

  // Start Real Assessment
  const handleStartAssessment = (name: string, department: string) => {
    setLearnerName(name);
    setLearnerDept(department);
    setAnswers({});
    setCurrentQuestionIndex(0);
    setLearnerStep('question');
  };

  // Submit Result to Server
  const submitResult = async (name: string, dept: string, ans: Record<number, ScoreValue>, res: AssessmentResult) => {
    try {
      await fetch('/api/responses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          department: dept,
          answers: ans,
          result: res
        })
      });
    } catch (err) {
      console.error('Failed to submit response to server:', err);
    }
  };

  // Answer a Question
  const handleSelectScore = (score: ScoreValue) => {
    const qId = QUESTIONS[currentQuestionIndex].id;
    const updatedAnswers = { ...answers, [qId]: score };
    setAnswers(updatedAnswers);

    // Auto-advance after small delay
    setTimeout(() => {
      if (currentQuestionIndex < QUESTIONS.length - 1) {
        setCurrentQuestionIndex((prev) => prev + 1);
      } else {
        // Last question completed -> finalize and show results
        const calculated = calculateAssessmentResult(updatedAnswers);
        setCurrentResult(calculated);
        submitResult(learnerName, learnerDept, updatedAnswers, calculated);
        setLearnerStep('result');
      }
    }, 180);
  };

  const handlePrevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < QUESTIONS.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handleRetest = () => {
    setLearnerStep('intro');
    setAnswers({});
    setCurrentQuestionIndex(0);
    setCurrentResult(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Top Header */}
      <Header
        currentTab={currentTab}
        onTabChange={handleTabChange}
        isAdminLoggedIn={isAdminLoggedIn}
      />

      {/* Main Viewport Area */}
      <main className="flex-1">
        {currentTab === 'learner' ? (
          <div>
            {learnerStep === 'intro' && (
              <LearnerIntro
                onStart={handleStartAssessment}
              />
            )}

            {learnerStep === 'question' && (
              <QuestionCard
                key={QUESTIONS[currentQuestionIndex].id}
                question={QUESTIONS[currentQuestionIndex]}
                currentIndex={currentQuestionIndex}
                totalCount={QUESTIONS.length}
                selectedScore={answers[QUESTIONS[currentQuestionIndex].id]}
                onSelectScore={handleSelectScore}
                onPrev={handlePrevQuestion}
                onNext={handleNextQuestion}
                canPrev={currentQuestionIndex > 0}
                canNext={currentQuestionIndex < QUESTIONS.length - 1 && Boolean(answers[QUESTIONS[currentQuestionIndex].id])}
              />
            )}

            {learnerStep === 'result' && currentResult && (
              <ResultReport
                learnerName={learnerName}
                learnerDept={learnerDept}
                result={currentResult}
                onRetest={handleRetest}
              />
            )}
          </div>
        ) : (
          <AdminDashboard onLogout={() => setIsAdminLoggedIn(false)} />
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* Admin Login Modal */}
      <AdminLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onSuccess={handleAdminLoginSuccess}
      />
    </div>
  );
}
