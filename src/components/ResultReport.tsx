/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import { Download, RotateCcw, Compass, CheckCircle2, TrendingUp, Lightbulb, Users, Shield, Share2, X } from 'lucide-react';
import { AssessmentResult } from '../types.ts';
import { RadarChart } from './RadarChart.tsx';
import { AICoachChat } from './AICoachChat.tsx';
import { generateStrengths, generateGrowthAreas, generateActionPlans } from '../utils/scoring.ts';

import { toJpeg } from 'html-to-image';

interface ResultReportProps {
  learnerName: string;
  learnerDept: string;
  result: AssessmentResult;
  onRetest: () => void;
}

export const ResultReport: React.FC<ResultReportProps> = ({
  learnerName,
  learnerDept,
  result,
  onRetest
}) => {
  const reportRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadedImageUrl, setDownloadedImageUrl] = useState<string | null>(null);
  const [downloadBlobUrl, setDownloadBlobUrl] = useState<string | null>(null);
  const [downloadFile, setDownloadFile] = useState<File | null>(null);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);

  // Robust fallbacks so action plans, strengths, and growth areas are ALWAYS populated
  const effectiveStrengths = (result.strengths && result.strengths.length > 0)
    ? result.strengths
    : generateStrengths(
        result.primaryType,
        result.transactionalPart1,
        result.transactionalPart2,
        result.transformationalTotal
      );

  const effectiveGrowthAreas = (result.growthAreas && result.growthAreas.length > 0)
    ? result.growthAreas
    : generateGrowthAreas(
        result.primaryType,
        result.transactionalPart1,
        result.transactionalPart2,
        result.transformationalTotal
      );

  const effectiveActionPlans = (result.actionPlans && result.actionPlans.length > 0)
    ? result.actionPlans
    : generateActionPlans(
        result.primaryType,
        result.transactionalPart1,
        result.transactionalPart2,
        result.transformationalTotal
      );

  const radarScores = [
    {
      label: '1) 조건적 보상',
      subLabel: '1~4번 문항',
      value: result.contingentRewardPct,
      rawValue: result.contingentReward,
      maxValue: 20
    },
    {
      label: '2) 적극적 예외관리',
      subLabel: '5~8번 문항',
      value: result.activeManagementPct,
      rawValue: result.activeManagement,
      maxValue: 20
    },
    {
      label: '3) 소극적 예외관리',
      subLabel: '9~12번 문항',
      value: result.passiveManagementPct,
      rawValue: result.passiveManagement,
      maxValue: 20
    },
    {
      label: '4) 방임',
      subLabel: '13~16번 문항',
      value: result.laissezFairePct,
      rawValue: result.laissezFaire,
      maxValue: 20
    },
    {
      label: '5) 이상적 영향력',
      subLabel: '17~20번 문항',
      value: result.idealizedPct,
      rawValue: result.idealizedInfluence,
      maxValue: 20
    },
    {
      label: '6) 영감과 동기부여',
      subLabel: '21~24번 문항',
      value: result.inspirationalPct,
      rawValue: result.inspirationalMotivation,
      maxValue: 20
    },
    {
      label: '7) 지적 자극',
      subLabel: '25~28번 문항',
      value: result.intellectualPct,
      rawValue: result.intellectualStimulation,
      maxValue: 20
    },
    {
      label: '8) 개별적 배려',
      subLabel: '29~32번 문항',
      value: result.individualizedPct,
      rawValue: result.individualizedConsideration,
      maxValue: 20
    }
  ];

  const handleDownloadJpg = async () => {
    if (!reportRef.current || isDownloading) return;
    setIsDownloading(true);

    try {
      const element = reportRef.current;
      const fileName = `리더십검사_코칭보고서_${learnerName || '응답자'}.jpg`;

      // Use html-to-image which natively supports modern CSS (Tailwind 4 oklch), inline SVGs, and high-DPI scaling
      const dataUrl = await toJpeg(element, {
        quality: 0.95,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        cacheBust: true,
        style: {
          width: '1024px',
          maxWidth: '1024px',
          margin: '0 auto',
          boxSizing: 'border-box'
        }
      });

      // Convert DataURL to binary Blob
      const byteString = atob(dataUrl.split(',')[1]);
      const mimeString = dataUrl.split(',')[0].split(':')[1].split(';')[0];
      const ab = new ArrayBuffer(byteString.length);
      const ia = new Uint8Array(ab);
      for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
      }
      const blob = new Blob([ab], { type: mimeString });
      const blobUrl = URL.createObjectURL(blob);
      const file = new File([blob], fileName, { type: 'image/jpeg' });

      setDownloadedImageUrl(dataUrl);
      setDownloadBlobUrl(blobUrl);
      setDownloadFile(file);
      setIsImageModalOpen(true);

      // Attempt automatic download for PC / supporting browsers
      try {
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = fileName;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        setTimeout(() => {
          if (document.body.contains(link)) {
            document.body.removeChild(link);
          }
        }, 1000);
      } catch (err) {
        console.warn('Direct programmatic download blocked by environment:', err);
      }
    } catch (err: any) {
      console.error('Error generating JPG:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleMobileShare = async () => {
    if (!downloadFile) return;
    try {
      if (typeof navigator !== 'undefined' && navigator.canShare && navigator.canShare({ files: [downloadFile] })) {
        await navigator.share({
          files: [downloadFile],
          title: '리더십 코칭 보고서',
          text: `${learnerName} 팀장 리더십 역량 검사 결과 보고서`
        });
      } else if (downloadBlobUrl) {
        const link = document.createElement('a');
        link.href = downloadBlobUrl;
        link.download = downloadFile.name;
        link.click();
      }
    } catch (err) {
      console.warn('Share error or cancelled:', err);
    }
  };

  const handleOpenInNewTab = () => {
    if (!downloadedImageUrl) return;
    const newWin = window.open();
    if (newWin) {
      newWin.document.write(
        `<!DOCTYPE html><html><head><title>리더십 코칭 보고서</title><meta name="viewport" content="width=device-width, initial-scale=1.0"></head><body style="margin:0;background:#1e293b;display:flex;justify-content:center;align-items:center;min-height:100vh;padding:16px;"><img src="${downloadedImageUrl}" style="max-width:100%;height:auto;border-radius:12px;box-shadow:0 10px 25px rgba(0,0,0,0.5);" alt="리더십 코칭 보고서" /><p style="color:#fff;text-align:center;position:fixed;bottom:10px;font-size:12px;background:rgba(0,0,0,0.6);padding:6px 12px;border-radius:20px;">💡 이미지를 길게 꾹 눌러 [사진 앱에 저장]하세요</p></body></html>`
      );
    } else {
      location.href = downloadedImageUrl;
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-10">
      {/* Top Action Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-xs font-semibold text-blue-700 uppercase tracking-wider">
            검사 결과 분석 완료
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            팀 리더십 코칭 보고서
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadJpg}
            disabled={isDownloading}
            className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{isDownloading ? 'JPG 생성 중...' : '1장 JPG 파일 다운로드'}</span>
          </button>

          <button
            type="button"
            onClick={onRetest}
            className="flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>다시 검사하기</span>
          </button>
        </div>
      </div>

      {/* ===================== JPG DOWNLOAD TARGET CONTAINER ===================== */}
      <div
        ref={reportRef}
        className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm text-slate-900"
      >
        {/* Report Top Header */}
        <div className="border-b border-slate-200 pb-6 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-blue-700 mb-1">
              <Compass className="w-4 h-4" />
              <span>LEARNTOPIA 리더십 코칭 리포트</span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              {result.typeTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-xl">
              {result.typeSubtitle}
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 sm:text-right shrink-0">
            <div className="text-xs text-slate-500 font-medium">응답자 정보</div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">
              {learnerName} 팀장 <span className="text-slate-400 font-normal">({learnerDept})</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
              검사일자: {new Date().toLocaleDateString('ko-KR')}
            </div>
          </div>
        </div>

        {/* 1. Core Comparison: 거래적(관리자) vs 변혁적(육성자) */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-slate-900">
              1. 리더십 양대 축 비교 (총 80점 만점)
            </h3>
            <span className="text-xs text-slate-500">
              {result.transactionalTotal > result.transformationalTotal
                ? '관리자(거래적) 특성 우세'
                : result.transactionalTotal < result.transformationalTotal
                ? '육성자(변혁적) 특성 우세'
                : '관리자 & 육성자 균형'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Transactional Card */}
            <div className={`p-4 rounded-xl border transition-all ${
              result.primaryType === 'transactional'
                ? 'bg-blue-50/70 border-blue-300 ring-1 ring-blue-300'
                : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className="text-xs font-bold text-slate-900">거래적 리더십 (관리자 Manager)</span>
                  <div className="text-[11px] text-slate-500">1~16번 문항 합계</div>
                </div>
                <div className="text-right">
                  <span className="text-xl font-black text-blue-900 tabular-nums">
                    {result.transactionalTotal}
                  </span>
                  <span className="text-xs text-slate-500"> / 80점</span>
                </div>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden mb-2">
                <div
                  className="bg-blue-600 h-2 rounded-full"
                  style={{ width: `${result.transactionalPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>달성도: {result.transactionalPct}%</span>
                <span>조건적 보상 · 예외관리</span>
              </div>
            </div>

            {/* Transformational Card */}
            <div className={`p-4 rounded-xl border transition-all ${
              result.primaryType === 'transformational'
                ? 'bg-indigo-50/70 border-indigo-300 ring-1 ring-indigo-300'
                : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className="text-xs font-bold text-indigo-950">변혁적 리더십 (육성자 Coach)</span>
                  <div className="text-[11px] text-slate-500">17~32번 문항 합계</div>
                </div>
                <div className="text-right">
                  <span className="text-xl font-black text-indigo-900 tabular-nums">
                    {result.transformationalTotal}
                  </span>
                  <span className="text-xs text-slate-500"> / 80점</span>
                </div>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden mb-2">
                <div
                  className="bg-indigo-600 h-2 rounded-full"
                  style={{ width: `${result.transformationalPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>달성도: {result.transformationalPct}%</span>
                <span>비전 공유 · 강점 육성</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. 3개 구간 세부 비교 분석 (첨부 1 & 2 근거) */}
        <div className="mb-8">
          <h3 className="text-sm font-bold text-slate-900 mb-3">
            2. 검사 결과 3개 구간 세부 비교
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Section 1 */}
            <div className="p-4 rounded-xl border border-slate-200 bg-white">
              <div className="text-xs font-bold text-slate-800 mb-1">
                [구간 1] 조건적 보상 / 적극적 예외관리
              </div>
              <div className="text-[11px] text-slate-500 mb-2">1~8번 문항 (기준 설정 및 사전 통제)</div>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="text-2xl font-bold text-slate-900 tabular-nums">
                  {result.transactionalPart1}
                </span>
                <span className="text-xs text-slate-400">/ 40점 ({result.part1Pct}%)</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                성과에 따른 보상 약속과 실수 예방을 위한 기준 점검 행동을 평가합니다.
              </p>
            </div>

            {/* Section 2 */}
            <div className="p-4 rounded-xl border border-slate-200 bg-white">
              <div className="text-xs font-bold text-slate-800 mb-1">
                [구간 2] 소극적 예외관리 / 방임
              </div>
              <div className="text-[11px] text-slate-500 mb-2">9~16번 문항 (문제 후 개입 및 회피)</div>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="text-2xl font-bold text-slate-900 tabular-nums">
                  {result.transactionalPart2}
                </span>
                <span className="text-xs text-slate-400">/ 40점 ({result.part2Pct}%)</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                점수가 낮을수록 적시에 개입하고 문제를 능동적으로 해결함을 의미합니다.
              </p>
            </div>

            {/* Section 3 */}
            <div className="p-4 rounded-xl border border-slate-200 bg-white">
              <div className="text-xs font-bold text-slate-800 mb-1">
                [구간 3] 변혁적 리더십 (육성자)
              </div>
              <div className="text-[11px] text-slate-500 mb-2">17~32번 문항 (비전, 자극, 배려)</div>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="text-2xl font-bold text-indigo-700 tabular-nums">
                  {result.transformationalTotal}
                </span>
                <span className="text-xs text-slate-400">/ 80점 ({result.transformationalPct}%)</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                신념, 영감, 창의적 도전, 팀원 맞춤 성장을 견인하는 역량을 평가합니다.
              </p>
            </div>
          </div>
        </div>

        {/* 3. Radar Chart (방사형 차트) */}
        <div className="mb-8 border border-slate-200 rounded-xl p-5 bg-slate-50/50">
          <div className="text-center mb-4">
            <h3 className="text-sm font-bold text-slate-900">
              3. 리더십 8가지 요인, 방사형 차트
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              거래적 리더십 4개 요인과 변혁적 리더십 4개 요인의 종합 균형도
            </p>
          </div>

          <div className="flex justify-center">
            <RadarChart scores={radarScores} size={420} />
          </div>
        </div>

        {/* 4. Strengths & Growth Areas */}
        <div className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-900 mb-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>현재 돋보이는 리더십 강점</span>
            </div>
            <ul className="text-xs text-slate-700 space-y-1.5 leading-relaxed">
              {effectiveStrengths.map((str, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-emerald-700 font-bold">1.{idx + 1}</span>
                  <span>{str}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/40">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-900 mb-2">
              <TrendingUp className="w-4 h-4 text-amber-700" />
              <span>더 큰 도약을 위한 보완 포인트</span>
            </div>
            <ul className="text-xs text-slate-700 space-y-1.5 leading-relaxed">
              {effectiveGrowthAreas.map((gro, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-amber-700 font-bold">2.{idx + 1}</span>
                  <span>{gro}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 5. Practical Workplace Action Plans (직장 실천 가이드) */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb className="w-4 h-4 text-blue-700" />
            <h3 className="text-sm font-bold text-slate-900">
              4. 현업에서 즉시 실천하는 맞춤형 액션 플랜
            </h3>
          </div>
          <div className="space-y-3">
            {effectiveActionPlans.map((plan, i) => (
              <div key={i} className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-xs font-bold text-blue-800 bg-blue-100/80 px-2 py-0.5 rounded">
                    실천 {i + 1} : {plan.category}
                  </span>
                  <span className="text-xs font-semibold text-slate-900">
                    {plan.action}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed pl-1">
                  <strong>직장 실행 팁:</strong> {plan.workplaceTip}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Report Footer inside JPG capture */}
        <div className="border-t border-slate-200 mt-8 pt-4 flex items-center justify-between text-[11px] text-slate-400">
          <span>리더십 역량 검사 솔루션 (거래적 & 변혁적 리더십)</span>
          <span>&copy; 2026 LEARNTOPIA. All Rights Reserved.</span>
        </div>
      </div>
      {/* ===================== END OF JPG CONTAINER ===================== */}

      {/* 6. AI Coach Conversation Section */}
      <AICoachChat result={result} learnerName={learnerName} />

      {/* 1-Page JPG Download & Mobile Save Modal */}
      {isImageModalOpen && downloadedImageUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/75 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-4 sm:p-6 shadow-2xl border border-slate-200 max-h-[95vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                  <Download className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">
                    리더십 코칭 보고서 (1장 고화질 JPG)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    PC 및 모바일 기기에 고화질 이미지로 생성되었습니다.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsImageModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Long Press Guide Banner */}
            <div className="bg-blue-50 border border-blue-200 text-blue-900 p-3 rounded-xl text-xs mb-3 flex items-start gap-2">
              <span className="font-bold shrink-0">💡 저장 안내:</span>
              <span>
                <strong>모바일(스마트폰/태블릿)</strong>의 경우 아래 이미지를 <strong>길게 꾹 누르시면</strong> [사진 앱에 저장] 또는 [이미지 다운로드]를 바로 이용하실 수 있습니다.
              </span>
            </div>

            {/* Image Preview Container */}
            <div className="flex-1 overflow-y-auto border border-slate-200 rounded-xl p-2 bg-slate-100/50 flex justify-center mb-4">
              <img
                src={downloadedImageUrl}
                alt="리더십 코칭 보고서"
                className="max-w-full h-auto rounded shadow-xs select-auto touch-auto pointer-events-auto"
                style={{ WebkitTouchCallout: 'default' as any }}
              />
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <span className="text-[11px] text-slate-400">
                고해상도 2x JPG 이미지 (1024px 규격)
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {typeof navigator !== 'undefined' && 'share' in navigator && (
                  <button
                    type="button"
                    onClick={handleMobileShare}
                    className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>모바일 사진첩 저장 / 공유</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleOpenInNewTab}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                  title="새 탭에서 열어 길게 눌러 사진첩에 저장"
                >
                  <span>새 창에서 열기</span>
                </button>

                <a
                  href={downloadBlobUrl || downloadedImageUrl}
                  download={`리더십검사_코칭보고서_${learnerName || '응답자'}.jpg`}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>다운로드 다시 실행</span>
                </a>

                <button
                  type="button"
                  onClick={() => setIsImageModalOpen(false)}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  닫기
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
