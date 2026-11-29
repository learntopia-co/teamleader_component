/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { RespondentRecord } from '../types.ts';

interface LearnerMatrixProps {
  records: RespondentRecord[];
}

export const LearnerMatrix: React.FC<LearnerMatrixProps> = ({ records }) => {
  const [hoveredRecord, setHoveredRecord] = useState<RespondentRecord | null>(null);

  const width = 640;
  const height = 480;
  const padding = 65;

  // Min and max scores for transactional (16~80) and transformational (16~80)
  const minScore = 16;
  const maxScore = 80;
  const midScore = 48;

  // Scales
  const getX = (tx: number) => {
    const clamped = Math.max(minScore, Math.min(maxScore, tx));
    return padding + ((clamped - minScore) / (maxScore - minScore)) * (width - padding * 2);
  };

  const getY = (tf: number) => {
    const clamped = Math.max(minScore, Math.min(maxScore, tf));
    // Y-axis inverted in SVG: higher score goes to the top
    return height - padding - ((clamped - minScore) / (maxScore - minScore)) * (height - padding * 2);
  };

  const midX = getX(midScore);
  const midY = getY(midScore);

  // Quadrant Counts
  let q1Count = 0; // High Tx, High Tf (Top-Right: 통합형)
  let q2Count = 0; // Low Tx, High Tf (Top-Left: 육성자형)
  let q3Count = 0; // Low Tx, Low Tf (Bottom-Left: 기초형)
  let q4Count = 0; // High Tx, Low Tf (Bottom-Right: 관리자형)

  records.forEach((r) => {
    const tx = r.result.transactionalTotal;
    const tf = r.result.transformationalTotal;
    if (tx >= midScore && tf >= midScore) q1Count++;
    else if (tx < midScore && tf >= midScore) q2Count++;
    else if (tx < midScore && tf < midScore) q3Count++;
    else q4Count++;
  });

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            학습자 분포 4분면 매트릭스
          </h3>
          <p className="text-xs text-slate-500">
            개인정보 보호를 위해 실명을 노출하지 않고 일련번호(응답자1, 응답자2...)로 표시됩니다.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 inline-block" />
            <span>변혁적 우세</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" />
            <span>거래적 우세</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
            <span>균형형</span>
          </span>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="relative w-full overflow-x-auto flex justify-center">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full max-w-[640px] select-none text-xs"
        >
          {/* Quadrant Backgrounds */}
          {/* Q2: Top-Left (Low Tx, High Tf) -> 변혁적/육성자형 */}
          <rect
            x={padding}
            y={padding}
            width={midX - padding}
            height={midY - padding}
            fill="#eef2ff"
            opacity="0.6"
          />
          {/* Q1: Top-Right (High Tx, High Tf) -> 통합 리더십 */}
          <rect
            x={midX}
            y={padding}
            width={width - padding - midX}
            height={midY - padding}
            fill="#f0fdf4"
            opacity="0.6"
          />
          {/* Q3: Bottom-Left (Low Tx, Low Tf) -> 기초 강화형 */}
          <rect
            x={padding}
            y={midY}
            width={midX - padding}
            height={height - padding - midY}
            fill="#f8fafc"
            opacity="0.8"
          />
          {/* Q4: Bottom-Right (High Tx, Low Tf) -> 거래적/관리자형 */}
          <rect
            x={midX}
            y={midY}
            width={width - padding - midX}
            height={height - padding - midY}
            fill="#eff6ff"
            opacity="0.6"
          />

          {/* Quadrant Labels */}
          <text
            x={padding + 12}
            y={padding + 22}
            className="text-[11px] font-bold fill-indigo-900"
          >
            [2사분면] 변혁적 육성자형 ({q2Count}명)
          </text>
          <text
            x={padding + 12}
            y={padding + 36}
            className="text-[10px] fill-indigo-600"
          >
            비전 공유 및 팀원 성장 촉진
          </text>

          <text
            x={midX + 12}
            y={padding + 22}
            className="text-[11px] font-bold fill-emerald-900"
          >
            [1사분면] 통합 시너지 리더십 ({q1Count}명)
          </text>
          <text
            x={midX + 12}
            y={padding + 36}
            className="text-[10px] fill-emerald-600"
          >
            체계적 관리와 육성의 조화
          </text>

          <text
            x={padding + 12}
            y={midY + 22}
            className="text-[11px] font-bold fill-slate-700"
          >
            [3사분면] 기본 관리 확립형 ({q3Count}명)
          </text>
          <text
            x={padding + 12}
            y={midY + 36}
            className="text-[10px] fill-slate-500"
          >
            역할 기준 및 리더십 기초 강화
          </text>

          <text
            x={midX + 12}
            y={midY + 22}
            className="text-[11px] font-bold fill-blue-900"
          >
            [4사분면] 거래적 관리자형 ({q4Count}명)
          </text>
          <text
            x={midX + 12}
            y={midY + 36}
            className="text-[10px] fill-blue-600"
          >
            규칙 준수 및 명확한 성과 교환
          </text>

          {/* Center Dividing Lines */}
          <line
            x1={midX}
            y1={padding}
            x2={midX}
            y2={height - padding}
            stroke="#94a3b8"
            strokeWidth="1.5"
            strokeDasharray="4,4"
          />
          <line
            x1={padding}
            y1={midY}
            x2={width - padding}
            y2={midY}
            stroke="#94a3b8"
            strokeWidth="1.5"
            strokeDasharray="4,4"
          />

          {/* Boundary Axes */}
          <line
            x1={padding}
            y1={height - padding}
            x2={width - padding}
            y2={height - padding}
            stroke="#64748b"
            strokeWidth="1.5"
          />
          <line
            x1={padding}
            y1={padding}
            x2={padding}
            y2={height - padding}
            stroke="#64748b"
            strokeWidth="1.5"
          />

          {/* Axis Labels */}
          <text
            x={width / 2}
            y={height - 18}
            textAnchor="middle"
            className="text-[11px] font-bold fill-slate-800"
          >
            거래적 리더십 총점 (16점 ~ 80점) →
          </text>

          <text
            transform={`rotate(-90)`}
            x={-(height / 2)}
            y={22}
            textAnchor="middle"
            className="text-[11px] font-bold fill-slate-800"
          >
            변혁적 리더십 총점 (16점 ~ 80점) →
          </text>

          {/* Axis Tick Numbers */}
          <text x={padding} y={height - padding + 16} textAnchor="middle" className="text-[10px] fill-slate-400">16</text>
          <text x={midX} y={height - padding + 16} textAnchor="middle" className="text-[10px] font-bold fill-slate-600">48 (중간)</text>
          <text x={width - padding} y={height - padding + 16} textAnchor="middle" className="text-[10px] fill-slate-400">80</text>

          <text x={padding - 10} y={height - padding + 4} textAnchor="end" className="text-[10px] fill-slate-400">16</text>
          <text x={padding - 10} y={midY + 4} textAnchor="end" className="text-[10px] font-bold fill-slate-600">48</text>
          <text x={padding - 10} y={padding + 4} textAnchor="end" className="text-[10px] fill-slate-400">80</text>

          {/* Learner Data Points (Strictly Anonymous: 응답자1, 응답자2...) */}
          {records.map((r, idx) => {
            const cx = getX(r.result.transactionalTotal);
            const cy = getY(r.result.transformationalTotal);

            let dotColor = '#2563eb'; // blue for transactional
            if (r.result.primaryType === 'transformational') dotColor = '#4f46e5'; // indigo
            if (r.result.primaryType === 'balanced') dotColor = '#059669'; // emerald

            const isHovered = hoveredRecord?.id === r.id;

            return (
              <g
                key={r.id || idx}
                className="cursor-pointer transition-transform duration-150"
                onMouseEnter={() => setHoveredRecord(r)}
                onMouseLeave={() => setHoveredRecord(null)}
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 8 : 5.5}
                  fill={dotColor}
                  stroke="#ffffff"
                  strokeWidth="2"
                  className="transition-all"
                />
                <text
                  x={cx}
                  y={cy - 9}
                  textAnchor="middle"
                  className="text-[9px] font-bold fill-slate-700 pointer-events-none"
                >
                  {r.respondentAlias}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Hover Tooltip Overlay (Strictly Anonymous!) */}
        {hoveredRecord && (
          <div
            className="absolute z-20 bg-slate-900 text-white text-xs px-3 py-2 rounded-xl shadow-lg pointer-events-none transform -translate-x-1/2 -translate-y-full mb-3"
            style={{
              left: `${(getX(hoveredRecord.result.transactionalTotal) / width) * 100}%`,
              top: `${(getY(hoveredRecord.result.transformationalTotal) / height) * 100}%`
            }}
          >
            <div className="font-bold text-white flex items-center gap-1.5">
              <span>{hoveredRecord.respondentAlias}</span>
              <span className="text-slate-400 font-normal">({hoveredRecord.department})</span>
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">
              거래적: <strong className="text-blue-300">{hoveredRecord.result.transactionalTotal}점</strong> /
              변혁적: <strong className="text-indigo-300">{hoveredRecord.result.transformationalTotal}점</strong>
            </div>
            <div className="text-[10px] text-amber-300 mt-0.5">
              {hoveredRecord.result.typeTitle}
            </div>
          </div>
        )}
      </div>

      {records.length === 0 && (
        <div className="text-center py-10 text-xs text-slate-500">
          현재 등록된 학습자 응답 데이터가 없습니다. 상단에서 [모의 테스트]를 진행하거나 학습자 검사를 제출해 보세요.
        </div>
      )}
    </div>
  );
};
