/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface RadarChartProps {
  scores: {
    label: string;
    subLabel: string;
    value: number; // 0~100
    rawValue: number;
    maxValue: number;
  }[];
  size?: number;
}

export const RadarChart: React.FC<RadarChartProps> = ({ scores, size = 440 }) => {
  const center = size / 2;
  const radius = (size / 2) - 80;
  const count = scores.length;
  const angleStep = (Math.PI * 2) / count;

  // Concentric levels (20%, 40%, 60%, 80%, 100%)
  const levels = [0.2, 0.4, 0.6, 0.8, 1.0];

  // Calculate coordinates
  const getCoordinates = (index: number, level: number) => {
    // Start from top (-PI/2)
    const angle = (index * angleStep) - (Math.PI / 2);
    const x = center + radius * level * Math.cos(angle);
    const y = center + radius * level * Math.sin(angle);
    return { x, y };
  };

  // Build grid polygons
  const gridPolygons = levels.map((lvl) => {
    return scores
      .map((_, i) => {
        const { x, y } = getCoordinates(i, lvl);
        return `${x},${y}`;
      })
      .join(' ');
  });

  // Build data points and polygon
  const dataPoints = scores.map((s, i) => {
    const normalized = Math.max(0.1, Math.min(1.0, s.value / 100));
    return getCoordinates(i, normalized);
  });
  const dataPolygon = dataPoints.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="flex flex-col items-center justify-center w-full overflow-hidden">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="max-w-full h-auto overflow-visible select-none"
      >
        {/* Concentric grid lines */}
        {gridPolygons.map((poly, idx) => (
          <polygon
            key={idx}
            points={poly}
            fill={idx % 2 === 0 ? '#f8fafc' : '#ffffff'}
            stroke="#e2e8f0"
            strokeWidth="1"
          />
        ))}

        {/* Axis radial lines */}
        {scores.map((_, i) => {
          const { x, y } = getCoordinates(i, 1.0);
          return (
            <line
              key={i}
              x1={center}
              y1={center}
              x2={x}
              y2={y}
              stroke="#cbd5e1"
              strokeWidth="1"
              strokeDasharray="2,2"
            />
          );
        })}

        {/* Data polygon with soft gradient fill */}
        <polygon
          points={dataPolygon}
          fill="rgba(37, 99, 235, 0.22)"
          stroke="#2563eb"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Data vertices */}
        {dataPoints.map((pt, i) => (
          <g key={i}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r="4.5"
              fill="#1d4ed8"
              stroke="#ffffff"
              strokeWidth="2"
            />
          </g>
        ))}

        {/* Labels & Values */}
        {scores.map((s, i) => {
          const angle = (i * angleStep) - (Math.PI / 2);
          const labelDist = radius + 26;
          const lx = center + labelDist * Math.cos(angle);
          const ly = center + labelDist * Math.sin(angle);

          const cosVal = Math.cos(angle);
          const sinVal = Math.sin(angle);

          let textAnchor: 'middle' | 'start' | 'end' = 'middle';
          if (cosVal < -0.25) textAnchor = 'end';
          else if (cosVal > 0.25) textAnchor = 'start';
          else textAnchor = 'middle';

          // Vertical offset adjustments
          let dyLabel = -4;
          let dyValue = 9;
          if (sinVal < -0.8) {
            dyLabel = -12;
            dyValue = 1;
          } else if (sinVal > 0.8) {
            dyLabel = 12;
            dyValue = 24;
          }

          return (
            <g key={`lbl-${i}`} transform={`translate(${lx}, ${ly})`}>
              <text
                textAnchor={textAnchor}
                className="text-[11px] font-bold fill-slate-800"
                dy={dyLabel}
              >
                {s.label}
              </text>
              <text
                textAnchor={textAnchor}
                className="text-[10px] font-medium fill-blue-700 tabular-nums"
                dy={dyValue}
              >
                {s.rawValue}점 / {s.maxValue}점 ({s.value}%)
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
