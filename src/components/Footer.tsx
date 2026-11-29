/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200 bg-white py-6 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <div>
          <span className="font-semibold text-slate-700">리더십 역량 검사 솔루션</span>
          <span className="mx-2 text-slate-300">·</span>
          <span>거래적 리더십(관리자) & 변혁적 리더십(육성자)</span>
        </div>
        <div className="text-slate-600 font-medium">
          &copy; 2026 LEARNTOPIA. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
};
