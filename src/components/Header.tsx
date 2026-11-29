/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Compass, Users, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  currentTab: 'learner' | 'admin';
  onTabChange: (tab: 'learner' | 'admin') => void;
  isAdminLoggedIn: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onTabChange,
  isAdminLoggedIn
}) => {
  return (
    <header className="border-b border-slate-200 bg-white sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark & test title */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-blue-700 text-white flex items-center justify-center shadow-sm">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <div className="text-base font-bold text-slate-900 tracking-tight whitespace-nowrap">
              LEARNTOPIA
            </div>
            <div className="text-xs text-slate-500 font-medium whitespace-nowrap">
              리더십 역량 검사
            </div>
          </div>
        </div>

        {/* Zone 2: Navigation Links / Mode Segmented Controller */}
        <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => onTabChange('learner')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap shrink-0 ${
              currentTab === 'learner'
                ? 'bg-white text-blue-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>학습자 검사</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('admin')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap shrink-0 ${
              currentTab === 'admin'
                ? 'bg-white text-blue-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>강사진행 관리자</span>
            {isAdminLoggedIn && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" title="로그인됨" />
            )}
          </button>
        </nav>

        {/* Zone 3: Quick Action / Context badge */}
        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 shrink-0">
          <span>거래적(관리자) & 변혁적(육성자)</span>
        </div>
      </div>
    </header>
  );
};
