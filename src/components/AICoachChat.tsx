/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, User, Sparkles, AlertCircle } from 'lucide-react';
import { AssessmentResult, AIChatMessage } from '../types.ts';
import { generateExpertCoachingResponse } from '../utils/aiCoachEngine.ts';

interface AICoachChatProps {
  result: AssessmentResult;
  learnerName: string;
}

const SUGGESTED_QUESTIONS = [
  '지시 위주의 대화를 어떻게 질문형 코칭 대화로 바꿀 수 있을까요?',
  '실수한 팀원에게 감정 상하지 않게 건설적인 피드백을 주려면?',
  '팀원에게 자율성을 주면서도 마감 기한과 품질을 챙기는 방법은?',
  '성향이 소극적이거나 업무 의욕이 낮은 팀원을 동기부여하는 실천 팁은?'
];

export const AICoachChat: React.FC<AICoachChatProps> = ({ result, learnerName }) => {
  const [messages, setMessages] = useState<AIChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `${learnerName} 팀장님, 리더십 검사를 완료하시느라 수고 많으셨습니다. 이번 검사 결과(${result.typeTitle})를 바탕으로 현업에서 고민되거나 팀원과의 소통 중 추가로 궁금한 점이 있으시다면 언제든 편하게 질문해 주세요.`,
      timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (questionToSend?: string) => {
    const q = (questionToSend || inputText).trim();
    if (!q || isLoading) return;

    setErrorMsg(null);
    const userMsg: AIChatMessage = {
      id: String(Date.now()),
      role: 'user',
      content: q,
      timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          resultContext: result,
          conversationHistory: messages
        })
      });

      const data = await response.json();

      let replyText = data.reply;
      if (!replyText || !data.success) {
        replyText = generateExpertCoachingResponse(q, result);
      }

      // Filter out raw markdown symbols if any returned
      const cleanReply = (replyText || '')
        .replace(/^[#*]+\s?/gm, '')
        .replace(/\*\*(.*?)\*\*/g, '$1')
        .replace(/\*(.*?)\*/g, '$1');

      const assistantMsg: AIChatMessage = {
        id: String(Date.now() + 1),
        role: 'assistant',
        content: cleanReply,
        timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.warn('Network chat error, generating coaching reply via expert engine:', err);
      const localReply = generateExpertCoachingResponse(q, result);
      const assistantMsg: AIChatMessage = {
        id: String(Date.now() + 1),
        role: 'assistant',
        content: localReply,
        timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs mt-8">
      {/* Header */}
      <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-tight">AI 코치와의 대화</h3>
            <p className="text-[11px] text-slate-300">
              코칭보고서 외에 궁금한 리더십 고민이나 팀원 소통법을 질문해 보세요
            </p>
          </div>
        </div>
        <span className="text-[11px] bg-slate-800 text-slate-300 px-2.5 py-1 rounded">
          맞춤형 피드백
        </span>
      </div>

      {/* Suggested Questions */}
      <div className="bg-slate-50 border-b border-slate-200 p-3 sm:px-6">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>추천 코칭 질문 (클릭 시 자동 전송)</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {SUGGESTED_QUESTIONS.map((sq, i) => (
            <button
              key={i}
              type="button"
              disabled={isLoading}
              onClick={() => handleSend(sq)}
              className="text-xs text-left bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-slate-700 hover:text-blue-900 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              {sq}
            </button>
          ))}
        </div>
      </div>

      {/* Message History */}
      <div className="p-4 sm:p-6 max-h-[380px] overflow-y-auto space-y-4 bg-slate-50/50">
        {messages.map((m) => {
          const isUser = m.role === 'user';
          return (
            <div
              key={m.id}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                  isUser ? 'bg-blue-700 text-white' : 'bg-slate-800 text-white'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div className={`max-w-[85%] sm:max-w-[75%]`}>
                <div
                  className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                    isUser
                      ? 'bg-blue-700 text-white rounded-tr-none'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-xs'
                  }`}
                >
                  {m.content}
                </div>
                <div
                  className={`text-[10px] text-slate-400 mt-1 px-1 ${
                    isUser ? 'text-right' : 'text-left'
                  }`}
                >
                  {m.timestamp}
                </div>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-full bg-slate-800 text-white flex items-center justify-center text-xs shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white border border-slate-200 text-slate-600 rounded-2xl rounded-tl-none p-3.5 text-xs shadow-xs flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
              <span>AI 코치가 현업 맞춤 조언을 작성하고 있습니다...</span>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-200 p-3 rounded-xl">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 sm:p-4 bg-white border-t border-slate-200 flex items-center gap-2"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="리더십 행동이나 팀원 소통 관련 질문을 입력하세요..."
          disabled={isLoading}
          className="flex-1 px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
        />
        <button
          type="submit"
          disabled={!inputText.trim() || isLoading}
          className="px-4 py-2.5 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white text-xs sm:text-sm font-semibold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
        >
          <span>전송</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
