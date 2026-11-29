/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Database, Copy, Check, ExternalLink, X, AlertCircle, CheckCircle2, Play } from 'lucide-react';
import { GOOGLE_APPS_SCRIPT_CODE } from '../utils/gasScript.ts';

interface GasSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigSaved: () => void;
}

export const GasSetupModal: React.FC<GasSetupModalProps> = ({
  isOpen,
  onClose,
  onConfigSaved
}) => {
  const [gasUrl, setGasUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetch('/api/gas/config')
        .then(res => res.json())
        .then(data => {
          if (data.gasWebAppUrl) {
            setGasUrl(data.gasWebAppUrl);
          }
        })
        .catch(err => console.error('Failed to load gas config:', err));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setTestResult(null);

    try {
      const response = await fetch('/api/gas/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gasWebAppUrl: gasUrl })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setTestResult({
          success: true,
          message: 'Google Apps Script URL이 성공적으로 저장되었습니다.'
        });
        onConfigSaved();
      } else {
        throw new Error(data.message || '저장에 실패했습니다.');
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err.message || '저장 중 오류가 발생했습니다.'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestConnection = async () => {
    if (!gasUrl.trim()) {
      setTestResult({
        success: false,
        message: '먼저 Google Apps Script 웹 앱 배포 URL을 입력해 주세요.'
      });
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    try {
      const response = await fetch('/api/gas/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: gasUrl })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setTestResult({
          success: true,
          message: '🌿 실제 연동 검증 완료! 스프레드시트에 테스트 행이 정상적으로 기록되었습니다.'
        });
        onConfigSaved();
      } else {
        throw new Error(data.message || '연결에 실패했습니다.');
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        message: `연동 테스트 실패: ${err.message}`
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Google Sheets DB 연동 & Apps Script 관리
              </h3>
              <p className="text-[11px] text-slate-500">
                응답자 정보(성함, 부서)와 검사 결과가 실시간으로 기록되는 구글 스프레드시트 연동
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto space-y-5 text-xs text-slate-700">
          {/* Step 1: URL input & Test */}
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
            <h4 className="font-bold text-slate-900 mb-2 flex items-center gap-1.5 text-xs">
              <span>1단계: Google Apps Script 웹 앱 배포 URL 등록 및 검증</span>
            </h4>
            <div className="space-y-2">
              <input
                type="url"
                value={gasUrl}
                onChange={(e) => setGasUrl(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono"
              />
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[11px] text-slate-500">
                  배포 시 &quot;액세스 권한: 모든 사용자 (Anyone)&quot; 설정 필수
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={isSaving}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    {isSaving ? '저장 중...' : 'URL 저장'}
                  </button>
                  <button
                    type="button"
                    onClick={handleTestConnection}
                    disabled={isTesting || !gasUrl.trim()}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>{isTesting ? '연동 테스트 중...' : '🌿 GAS 배포 URL 실제 연동 검증'}</span>
                  </button>
                </div>
              </div>
            </div>

            {testResult && (
              <div
                className={`mt-3 p-3 rounded-lg border text-xs flex items-start gap-2 ${
                  testResult.success
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                {testResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                )}
                <span>{testResult.message}</span>
              </div>
            )}
          </div>

          {/* Step 2: Code.gs Snippet */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-bold text-slate-900 text-xs">
                2단계: 구글 시트 Apps Script 소스 코드 (Code.gs)
              </h4>
              <button
                type="button"
                onClick={handleCopyCode}
                className="flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-900 bg-blue-50 px-2.5 py-1 rounded-md transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? '복사 완료!' : 'Code.gs 코드 전체 복사'}</span>
              </button>
            </div>
            <div className="bg-slate-900 text-slate-200 p-3.5 rounded-xl font-mono text-[11px] max-h-48 overflow-y-auto leading-relaxed border border-slate-800">
              <pre>{GOOGLE_APPS_SCRIPT_CODE}</pre>
            </div>
          </div>

          {/* Step 3: Deployment Instruction Steps */}
          <div className="bg-blue-50/60 border border-blue-200/80 p-4 rounded-xl text-blue-950 text-xs space-y-1.5">
            <div className="font-bold mb-1">스프레드시트 3분 완성 안내 :</div>
            <ol className="list-decimal list-inside space-y-1 leading-relaxed text-blue-900">
              <li>사용할 구글 스프레드시트 접속 후 상단 메뉴의 [확장 프로그램] &gt; [Apps Script] 클릭</li>
              <li>위의 [Code.gs 코드 전체 복사] 버튼을 누른 뒤 에디터에 붙여넣고 저장(Ctrl+S)</li>
              <li>우측 상단 [배포] &gt; [새 배포] 클릭 &gt; 유형을 [웹 앱]으로 선택</li>
              <li><strong>[다음 사용자 권한으로 실행]</strong>: &apos;나(내 계정)&apos; 선택</li>
              <li><strong>[액세스 권한이 있는 사용자]</strong>: 반드시 <strong>&apos;모든 사용자(Anyone)&apos;</strong> 선택</li>
              <li>생성된 웹 앱 URL을 복사하여 상단 입력창에 붙여넣고 [🌿 GAS 배포 URL 실제 연동 검증] 클릭!</li>
            </ol>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
