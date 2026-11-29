/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ArrowRight, Shield, Info } from 'lucide-react';

interface LearnerIntroProps {
  onStart: (name: string, department: string) => void;
}

export const LearnerIntro: React.FC<LearnerIntroProps> = ({ onStart }) => {
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [showError, setShowError] = useState(false);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !department.trim()) {
      setShowError(true);
      return;
    }
    setShowError(false);
    onStart(name.trim(), department.trim());
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
      {/* Title & Introduction Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 mb-8 shadow-xs">
        <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold uppercase tracking-wider mb-2">
          <span>리더십 역량 검사</span>
          <span>·</span>
          <span>LEARNTOPIA</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-4">
          팀 관리자 · 육성자로서의 리더십 역량 검사
        </h1>
        <p className="text-base text-slate-600 leading-relaxed mb-8">
          팀원이 바라보는 팀장님은 <strong className="text-slate-900 font-semibold">관리자(Manager)</strong>와 <strong className="text-slate-900 font-semibold">육성자(Coach)</strong> 중 어디에 가까울까요?
          본 검사는 32개 문항을 통해 팀 리더의 행동 특성을 점검하고, 평소 직장에서 즉시 실행할 수 있는 실천적 코칭 방안을 도출하기 위한 것입니다.
        </p>

        {/* 2 Frameworks Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-5">
            <div className="mb-3">
              <h3 className="text-base font-bold text-slate-900">거래적 리더십 (관리자 Manager)</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mb-3">
              부하직원과의 합의된 기대치와 교환관계(LMX)를 바탕으로 조직의 목표 달성과 기준 준수를 관리합니다.
            </p>
            <ul className="text-xs text-slate-600 space-y-1.5">
              <li className="flex items-start gap-1.5">
                <span className="text-blue-600 font-bold">·</span>
                <span><strong>조건적 보상</strong> : 분명한 요구사항과 노력에 상응하는 인정/보상</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-blue-600 font-bold">·</span>
                <span><strong>적극적 예외관리</strong> : 규칙 위반 및 실수 발생 사전 예방 예의주시</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-blue-600 font-bold">·</span>
                <span><strong>소극적 예외관리/방임</strong> : 문제 심각화 후 개입 또는 의사결정 회피</span>
              </li>
            </ul>
          </div>

          <div className="bg-blue-50/50 border border-blue-200/70 rounded-xl p-5">
            <div className="mb-3">
              <h3 className="text-base font-bold text-blue-950">변혁적 리더십 (육성자 Coach)</h3>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed mb-3">
              미래 비전과 사명감을 제시하여 팀원의 잠재력을 자극하고 성장을 촉진하는 리더십입니다.
            </p>
            <ul className="text-xs text-slate-700 space-y-1.5">
              <li className="flex items-start gap-1.5">
                <span className="text-blue-700 font-bold">·</span>
                <span><strong>이상적 영향력</strong> : 자부심 고취, 신념과 윤리적 의사결정</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-blue-700 font-bold">·</span>
                <span><strong>영감과 동기부여</strong> : 도전적 비전 설명, 미래 낙관 및 열정</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-blue-700 font-bold">·</span>
                <span><strong>지적 자극 & 개별 배려</strong> : 창의적 대안 모색, 팀원 강점 육성</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Assessment Instruction Box */}
        <div className="flex items-start gap-3 bg-amber-50/70 border border-amber-200/80 rounded-xl p-4 text-xs text-amber-900 mb-8">
          <Info className="w-4 h-4 shrink-0 text-amber-700 mt-0.5" />
          <div className="leading-relaxed">
            <span className="font-semibold text-amber-950">검사 응답 안내 : </span>
            총 32문항으로 구성되어 있으며 문항별 5점 척도(1점: 매우 그렇지 않음 ~ 5점: 매우 그러함)로 솔직하게 응답해 주세요.
            카드를 클릭하면 자동으로 다음 문항으로 넘어가며, 언제든 이전 문항으로 되돌아갈 수 있습니다.
          </div>
        </div>

        {/* Learner Information Form */}
        <form onSubmit={handleStart} className="border-t border-slate-200 pt-6">
          <h2 className="text-sm font-bold text-slate-900 mb-4">
            응답자 기본 정보 입력
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="learner-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                성함 <span className="text-red-500">*</span>
              </label>
              <input
                id="learner-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="예: 홍길동"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              />
            </div>
            <div>
              <label htmlFor="learner-dept" className="block text-xs font-medium text-slate-700 mb-1.5">
                소속 부서 <span className="text-red-500">*</span>
              </label>
              <input
                id="learner-dept"
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="예: 마케팅운영팀"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              />
            </div>
          </div>

          {showError && (
            <p className="text-xs text-red-600 mb-4">
              성함과 소속 부서를 모두 입력해 주셔야 검사를 시작할 수 있습니다.
            </p>
          )}

          {/* Privacy Notice */}
          <div className="flex items-center gap-2 text-[11px] text-slate-500 mb-6 bg-slate-50 p-2.5 rounded-lg border border-slate-200/60">
            <Shield className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span>
              개인정보 보호 기준: 본 웹앱은 학습자 확인을 위한 성함과 부서 정보만 수집하며, 성별, 연령, 주민번호 등 민감정보는 일체 수집하지 않습니다.
            </span>
          </div>

          {/* Action Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <span>검사 시작하기 (32문항)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
