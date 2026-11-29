/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  RefreshCw,
  Trash2,
  KeyRound,
  Database,
  BarChart3,
  Users,
  Compass,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  Sparkles,
  X,
  FileText
} from 'lucide-react';
import { RespondentRecord, AdminStats, ScoreValue, AssessmentResult } from '../types.ts';
import { LearnerMatrix } from './LearnerMatrix.tsx';
import { AdminChangePasswordModal } from './AdminChangePasswordModal.tsx';
import { GasSetupModal } from './GasSetupModal.tsx';
import { generateMockAnswers, calculateAssessmentResult } from '../utils/scoring.ts';
import { ResultReport } from './ResultReport.tsx';

interface AdminDashboardProps {
  onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const [records, setRecords] = useState<RespondentRecord[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGasConfigured, setIsGasConfigured] = useState(false);

  // Modals
  const [isChangePwOpen, setIsChangePwOpen] = useState(false);
  const [isGasModalOpen, setIsGasModalOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [isMockModalOpen, setIsMockModalOpen] = useState(false);
  const [isMockGenerating, setIsMockGenerating] = useState(false);
  const [inspectReportRecord, setInspectReportRecord] = useState<RespondentRecord | null>(null);
  const [resetPasswordInput, setResetPasswordInput] = useState('');
  const [resetError, setResetError] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState(false);

  // Detail Modal
  const [selectedRecord, setSelectedRecord] = useState<RespondentRecord | null>(null);
  const [syncToast, setSyncToast] = useState<{ type: 'success' | 'info' | 'error'; message: string } | null>(null);

  const fetchResponses = async (manualSync = false) => {
    setIsLoading(true);
    if (manualSync) setSyncToast(null);

    try {
      const url = manualSync ? '/api/responses?sync=true' : '/api/responses';
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setRecords(data.records || []);
        setStats(data.stats || null);
        setIsGasConfigured(Boolean(data.gasConfigured));

        if (manualSync) {
          if (data.syncResult?.success) {
            setSyncToast({
              type: 'success',
              message: `🌿 Google 스프레드시트 최신 데이터 ${data.syncResult.count}건을 성공적으로 불러왔습니다.`
            });
          } else if (data.gasConfigured && data.syncResult?.error) {
            setSyncToast({
              type: 'error',
              message: `스프레드시트 동기화 실패: ${data.syncResult.error}`
            });
          } else if (!data.gasConfigured) {
            setSyncToast({
              type: 'info',
              message: `현재 로컬 데이터 ${data.records?.length || 0}건 새로고침 완료 (Google Sheets 연동 시 실시간 시트 데이터가 반영됩니다).`
            });
          } else {
            setSyncToast({
              type: 'success',
              message: `데이터 새로고침 완료 (총 ${data.records?.length || 0}건)`
            });
          }
          setTimeout(() => setSyncToast(null), 5000);
        }
      }
    } catch (err) {
      console.error('Failed to fetch responses:', err);
      if (manualSync) {
        setSyncToast({ type: 'error', message: '데이터 불러오기 중 통신 오류가 발생했습니다.' });
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchResponses(false);
  }, []);

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    setIsResetting(true);

    try {
      const res = await fetch('/api/responses', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: resetPasswordInput })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || '초기화에 실패했습니다.');
      }

      setIsResetConfirmOpen(false);
      setResetPasswordInput('');
      setRecords([]);
      setStats({
        totalCount: 0,
        transactionalCount: 0,
        transformationalCount: 0,
        balancedCount: 0,
        transactionalRatio: 0,
        transformationalRatio: 0,
        balancedRatio: 0,
        avgTransactionalPart1: 0,
        avgTransactionalPart2: 0,
        avgTransactionalTotal: 0,
        avgTransformationalTotal: 0,
        avgIdealized: 0,
        avgInspirational: 0,
        avgIntellectual: 0,
        avgIndividualized: 0
      });
      setSyncToast({
        type: 'info',
        message: '강사 관리자 페이지의 검사 통계 및 현황 분석이 초기화되었습니다. (Google 스프레드시트 기록은 안전하게 보존 중)'
      });
      setTimeout(() => setSyncToast(null), 6000);
    } catch (err: any) {
      setResetError(err.message || '비밀번호를 확인해 주세요.');
    } finally {
      setIsResetting(false);
    }
  };

  const handleGenerateMock = async (seedType: 'transformational' | 'transactional' | 'balanced') => {
    setIsMockGenerating(true);
    try {
      const answers = generateMockAnswers(seedType);
      const calculated = calculateAssessmentResult(answers);
      const mockName = seedType === 'transformational' ? '모의 강육성 팀장' : seedType === 'transactional' ? '모의 최관리 팀장' : '모의 정조화 팀장';
      const mockDept = seedType === 'transformational' ? '인재육성팀' : seedType === 'transactional' ? '생산관리팀' : '기획전략실';

      const res = await fetch('/api/responses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: mockName,
          department: mockDept,
          answers,
          result: calculated
        })
      });
      const data = await res.json();
      if (data.success && data.record) {
        setIsMockModalOpen(false);
        await fetchResponses();
        setInspectReportRecord(data.record);
      }
    } catch (err) {
      console.error('Failed to generate mock test:', err);
      alert('모의 테스트 생성 중 오류가 발생했습니다.');
    } finally {
      setIsMockGenerating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Top Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 uppercase tracking-wider mb-1">
            <span>강사 진행 관리자 콘솔</span>
            <span>·</span>
            <span>LEARNTOPIA</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            팀 리더십 검사 통계 및 응답자 현황 분석
          </h1>
        </div>

        {/* Action Buttons Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Mock Test Button exclusively for Instructors */}
          <button
            type="button"
            onClick={() => setIsMockModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>모의 테스트 (샘플 생성 및 시연)</span>
          </button>

          {/* Real-time Refresh Button */}
          <button
            type="button"
            onClick={() => fetchResponses(true)}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-blue-600' : 'text-slate-500'}`} />
            <span>실시간 응답과 분석 새로고침</span>
          </button>

          {/* Google Sheets GAS Config Button */}
          <button
            type="button"
            onClick={() => setIsGasModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-xl transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
            <span>Google Sheets 연동</span>
            {isGasConfigured && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 inline-block" title="연동됨" />
            )}
          </button>

          {/* Change Password Button */}
          <button
            type="button"
            onClick={() => setIsChangePwOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl transition-colors cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-slate-500" />
            <span>비밀번호 변경</span>
          </button>

          {/* Reset Responses Button */}
          <button
            type="button"
            onClick={() => setIsResetConfirmOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 text-red-600" />
            <span>응답자 현황 초기화</span>
          </button>
        </div>
      </div>

      {/* Synchronization Feedback Banner */}
      {syncToast && (
        <div
          className={`mb-6 p-4 rounded-xl border flex items-center justify-between transition-all ${
            syncToast.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : syncToast.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-900'
              : 'bg-blue-50 border-blue-200 text-blue-900'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-medium">
            {syncToast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : syncToast.type === 'error' ? (
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            ) : (
              <RefreshCw className="w-4 h-4 text-blue-600 shrink-0" />
            )}
            <span>{syncToast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setSyncToast(null)}
            className="text-xs font-semibold text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs">
          <div className="text-xs font-medium text-slate-500 mb-1">총 응답자 수</div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900 tabular-nums">
              {stats?.totalCount || 0}
            </span>
            <span className="text-xs text-slate-500">명 완료</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-2">
            실시간 데이터 취합 중
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs">
          <div className="text-xs font-medium text-slate-500 mb-1">거래적 리더십(관리자) 우세</div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-blue-700 tabular-nums">
              {stats?.transactionalRatio.toFixed(1) || '0.0'}%
            </span>
            <span className="text-xs text-slate-500">({stats?.transactionalCount || 0}명)</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-2">
            소수점 첫째자리까지 기록
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs">
          <div className="text-xs font-medium text-slate-500 mb-1">변혁적 리더십(육성자) 우세</div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-indigo-700 tabular-nums">
              {stats?.transformationalRatio.toFixed(1) || '0.0'}%
            </span>
            <span className="text-xs text-slate-500">({stats?.transformationalCount || 0}명)</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-2">
            소수점 첫째자리까지 기록
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs">
          <div className="text-xs font-medium text-slate-500 mb-1">균형형 (조화 리더십)</div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-700 tabular-nums">
              {stats?.balancedRatio.toFixed(1) || '0.0'}%
            </span>
            <span className="text-xs text-slate-500">({stats?.balancedCount || 0}명)</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-2">
            동점 또는 양대 축 균형
          </div>
        </div>
      </div>

      {/* Main Grid: Learner Matrix & Type Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Learner Distribution 4-Quadrant Matrix (2 Columns) */}
        <div className="lg:col-span-2">
          <LearnerMatrix records={records} />
        </div>

        {/* 3 Categories Average Score Analysis (1 Column) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-1">
              구간별 집단 평균 비교
            </h3>
            <p className="text-xs text-slate-500 mb-5">
              전체 응답자의 3대 영역 평균 점수 (첨부 1, 2 기준)
            </p>

            <div className="space-y-4">
              {/* Part 1 */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-slate-800">
                    조건적 보상 / 적극적 예외관리
                  </span>
                  <span className="font-bold text-blue-700 tabular-nums">
                    {stats?.avgTransactionalPart1 || 0} / 40점
                  </span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${Math.min(100, ((stats?.avgTransactionalPart1 || 0) / 40) * 100)}%` }}
                  />
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  1~8번 문항 평균 (사전 예방 및 성과 교환)
                </div>
              </div>

              {/* Part 2 */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-slate-800">
                    소극적 예외관리 / 방임
                  </span>
                  <span className="font-bold text-amber-700 tabular-nums">
                    {stats?.avgTransactionalPart2 || 0} / 40점
                  </span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-amber-600 h-2 rounded-full"
                    style={{ width: `${Math.min(100, ((stats?.avgTransactionalPart2 || 0) / 40) * 100)}%` }}
                  />
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  9~16번 문항 평균 (사후 개입 및 회피)
                </div>
              </div>

              {/* Part 3 */}
              <div className="p-3.5 bg-indigo-50/50 rounded-xl border border-indigo-200">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-indigo-950">
                    변혁적 리더십 (육성자)
                  </span>
                  <span className="font-bold text-indigo-700 tabular-nums">
                    {stats?.avgTransformationalTotal || 0} / 80점
                  </span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-indigo-600 h-2 rounded-full"
                    style={{ width: `${Math.min(100, ((stats?.avgTransformationalTotal || 0) / 80) * 100)}%` }}
                  />
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  17~32번 문항 평균 (이상·영감·자극·배려)
                </div>
              </div>
            </div>
          </div>

          {/* Subscale Breakdown */}
          <div className="border-t border-slate-200 pt-4 mt-4">
            <div className="text-xs font-bold text-slate-900 mb-2">변혁적 4대 세부요소 평균</div>
            <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600">
              <div className="bg-slate-50 p-2 rounded">
                <span>이상적 영향력: </span>
                <strong className="text-slate-900">{stats?.avgIdealized || 0}</strong>/20
              </div>
              <div className="bg-slate-50 p-2 rounded">
                <span>영감·동기부여: </span>
                <strong className="text-slate-900">{stats?.avgInspirational || 0}</strong>/20
              </div>
              <div className="bg-slate-50 p-2 rounded">
                <span>지적 자극: </span>
                <strong className="text-slate-900">{stats?.avgIntellectual || 0}</strong>/20
              </div>
              <div className="bg-slate-50 p-2 rounded">
                <span>개별적 배려: </span>
                <strong className="text-slate-900">{stats?.avgIndividualized || 0}</strong>/20
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Respondent List Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              전체 응답자 목록 및 결과 명세
            </h3>
            <p className="text-xs text-slate-500">
              개인정보 보호를 위해 화면에는 응답 번호(응답자1, 응답자2...)로 기본 정렬됩니다.
            </p>
          </div>
          <span className="text-xs text-slate-500 font-medium">
            총 {records.length}건
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
              <tr>
                <th className="px-5 py-3">응답 번호</th>
                <th className="px-5 py-3">소속 부서</th>
                <th className="px-5 py-3 text-right">거래적 총점</th>
                <th className="px-5 py-3 text-right">변혁적 총점</th>
                <th className="px-5 py-3">주요 리더십 유형</th>
                <th className="px-5 py-3">응답일시</th>
                <th className="px-5 py-3 text-center">결과 세부조회</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {records.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-5 py-3.5 font-bold text-slate-900">
                    {r.respondentAlias}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">
                    {r.department}
                  </td>
                  <td className="px-5 py-3.5 text-right font-semibold text-blue-800 tabular-nums">
                    {r.result.transactionalTotal}점
                  </td>
                  <td className="px-5 py-3.5 text-right font-semibold text-indigo-800 tabular-nums">
                    {r.result.transformationalTotal}점
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                      r.result.primaryType === 'transactional'
                        ? 'bg-blue-100 text-blue-800'
                        : r.result.primaryType === 'transformational'
                        ? 'bg-indigo-100 text-indigo-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {r.result.typeTitle}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-slate-400 tabular-nums">
                    {new Date(r.createdAt).toLocaleString('ko-KR', {
                      month: 'numeric',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <button
                      type="button"
                      onClick={() => setSelectedRecord(r)}
                      className="px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition-colors cursor-pointer"
                    >
                      상세 보기
                    </button>
                  </td>
                </tr>
              ))}

              {records.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-500">
                    아직 수집된 응답 데이터가 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <AdminChangePasswordModal
        isOpen={isChangePwOpen}
        onClose={() => setIsChangePwOpen(false)}
      />

      <GasSetupModal
        isOpen={isGasModalOpen}
        onClose={() => setIsGasModalOpen(false)}
        onConfigSaved={() => fetchResponses()}
      />

      {/* Reset Confirmation Dialog */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center gap-2 text-amber-600 mb-3">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <h3 className="text-base font-bold text-slate-900">검사 통계 및 현황 분석 초기화</h3>
            </div>
            <p className="text-xs text-slate-600 mb-2 leading-relaxed">
              강사 관리자 화면의 검사 통계, 4분면 매트릭스, 응답자 목록 화면이 초기화(0건)됩니다.
            </p>
            <div className="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 p-2.5 rounded-lg mb-4 leading-relaxed">
              💡 <strong>안내:</strong> Google 스프레드시트의 원본 기록은 <strong>삭제되지 않고 안전하게 보존</strong>됩니다. (필요 시 [실시간 응답과 분석 새로고침] 버튼으로 언제든 다시 불러올 수 있습니다.)
            </div>
            <form onSubmit={handleResetSubmit} className="space-y-3">
              <input
                type="password"
                value={resetPasswordInput}
                onChange={(e) => setResetPasswordInput(e.target.value)}
                placeholder="관리자 비밀번호 입력"
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              {resetError && (
                <div className="text-xs text-red-600">{resetError}</div>
              )}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsResetConfirmOpen(false)}
                  className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={isResetting || !resetPasswordInput}
                  className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-900 disabled:bg-slate-300 rounded-lg cursor-pointer"
                >
                  {isResetting ? '초기화 중...' : '통계 및 현황 초기화'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Selected Respondent Detail Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {selectedRecord.respondentAlias} 검사 결과 요약
                </h3>
                <span className="text-xs text-slate-500">부서: {selectedRecord.department}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 bg-slate-100 px-2 py-1 rounded"
              >
                닫기
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-700 mb-6">
              <div className="flex justify-between p-2.5 bg-slate-50 rounded-lg">
                <span className="font-semibold">주요 리더십 유형</span>
                <span className="font-bold text-blue-900">{selectedRecord.result.typeTitle}</span>
              </div>
              <div className="flex justify-between p-2.5 bg-slate-50 rounded-lg">
                <span>거래적 리더십 총점</span>
                <span className="font-bold">{selectedRecord.result.transactionalTotal} / 80점</span>
              </div>
              <div className="flex justify-between p-2.5 bg-slate-50 rounded-lg">
                <span>변혁적 리더십 총점</span>
                <span className="font-bold">{selectedRecord.result.transformationalTotal} / 80점</span>
              </div>
              <div className="flex justify-between p-2.5 bg-slate-50 rounded-lg">
                <span>조건적 보상 / 적극적 예외관리 (1~8번)</span>
                <span>{selectedRecord.result.transactionalPart1} / 40점</span>
              </div>
              <div className="flex justify-between p-2.5 bg-slate-50 rounded-lg">
                <span>소극적 예외관리 / 방임 (9~16번)</span>
                <span>{selectedRecord.result.transactionalPart2} / 40점</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => {
                  const target = selectedRecord;
                  setSelectedRecord(null);
                  setInspectReportRecord(target);
                }}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>8각형 방사형 차트 & 코칭보고서 전문 보기</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Instructor Mock Test Selection Modal */}
      {isMockModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    강사용 모의 테스트 및 시연
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    원하는 유형의 모의 응답을 생성하여 통계 및 8각형 방사형 차트 코칭보고서를 시연합니다.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsMockModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 mb-6">
              <button
                type="button"
                disabled={isMockGenerating}
                onClick={() => handleGenerateMock('transformational')}
                className="w-full text-left p-3.5 rounded-xl border border-indigo-200 bg-indigo-50/50 hover:bg-indigo-100/60 transition-all cursor-pointer"
              >
                <div className="text-xs font-bold text-indigo-950">
                  1. 변혁적 리더십(육성자 Coach) 우세형 샘플 생성
                </div>
                <div className="text-[11px] text-slate-600 mt-0.5">
                  17~32번 문항 고득점 및 비전·동기부여 중심의 8각형 방사형 차트 도출
                </div>
              </button>

              <button
                type="button"
                disabled={isMockGenerating}
                onClick={() => handleGenerateMock('transactional')}
                className="w-full text-left p-3.5 rounded-xl border border-blue-200 bg-blue-50/50 hover:bg-blue-100/60 transition-all cursor-pointer"
              >
                <div className="text-xs font-bold text-blue-950">
                  2. 거래적 리더십(관리자 Manager) 우세형 샘플 생성
                </div>
                <div className="text-[11px] text-slate-600 mt-0.5">
                  1~16번 문항 고득점 및 조건적 보상·예외관리 중심의 8각형 방사형 차트 도출
                </div>
              </button>

              <button
                type="button"
                disabled={isMockGenerating}
                onClick={() => handleGenerateMock('balanced')}
                className="w-full text-left p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-100/60 transition-all cursor-pointer"
              >
                <div className="text-xs font-bold text-emerald-950">
                  3. 균형형(관리자 & 육성자 조화형) 샘플 생성
                </div>
                <div className="text-[11px] text-slate-600 mt-0.5">
                  관리와 육성 양대 축이 고르게 분포된 균형 리더십 샘플 도출
                </div>
              </button>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setIsMockModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                취소
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Coaching Report Review Modal for Instructors */}
      {inspectReportRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto">
          <div className="bg-slate-50 rounded-2xl max-w-4xl w-full my-8 p-4 sm:p-6 shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 bg-white p-4 rounded-xl">
              <div>
                <span className="text-xs font-bold text-indigo-700">
                  [강사 시연 모드] 학습자 코칭 보고서 전문
                </span>
                <h3 className="text-base font-bold text-slate-900">
                  {inspectReportRecord.respondentAlias} ({inspectReportRecord.name} / {inspectReportRecord.department})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectReportRecord(null)}
                className="px-3 py-1.5 bg-slate-800 text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                관리자 화면으로 돌아가기
              </button>
            </div>

            <ResultReport
              learnerName={inspectReportRecord.name}
              learnerDept={inspectReportRecord.department}
              result={inspectReportRecord.result}
              onRetest={() => setInspectReportRecord(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
};
