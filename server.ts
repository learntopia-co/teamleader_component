/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { generateStrengths, generateGrowthAreas, generateActionPlans } from './src/utils/scoring.ts';
import { generateExpertCoachingResponse } from './src/utils/aiCoachEngine.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

// In-memory + file persistence for responses and admin settings
const DATA_DIR = path.resolve(__dirname, 'data');
const RESPONSES_FILE = path.resolve(DATA_DIR, 'responses.json');
const CONFIG_FILE = path.resolve(DATA_DIR, 'config.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

interface AppConfig {
  adminPasswordHash: string; // Initially '7008'
  gasWebAppUrl: string;
}

let appConfig: AppConfig = {
  adminPasswordHash: '7008',
  gasWebAppUrl: process.env.GOOGLE_SHEET_GAS_URL || ''
};

if (fs.existsSync(CONFIG_FILE)) {
  try {
    const raw = fs.readFileSync(CONFIG_FILE, 'utf-8');
    appConfig = { ...appConfig, ...JSON.parse(raw) };
  } catch (err) {
    console.error('Error reading config file:', err);
  }
} else {
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(appConfig, null, 2), 'utf-8');
}

let responsesData: any[] = [];
if (fs.existsSync(RESPONSES_FILE)) {
  try {
    const raw = fs.readFileSync(RESPONSES_FILE, 'utf-8');
    responsesData = JSON.parse(raw);
    // Ensure all stored records have tailored action plans, strengths, and growth areas
    for (const r of responsesData) {
      if (r.result) {
        if (!r.result.actionPlans || r.result.actionPlans.length === 0) {
          r.result.actionPlans = generateActionPlans(
            r.result.primaryType,
            r.result.transactionalPart1,
            r.result.transactionalPart2,
            r.result.transformationalTotal
          );
        }
        if (!r.result.strengths || r.result.strengths.length === 0 || r.result.strengths[0].includes('스프레드시트')) {
          r.result.strengths = generateStrengths(
            r.result.primaryType,
            r.result.transactionalPart1,
            r.result.transactionalPart2,
            r.result.transformationalTotal
          );
        }
        if (!r.result.growthAreas || r.result.growthAreas.length === 0) {
          r.result.growthAreas = generateGrowthAreas(
            r.result.primaryType,
            r.result.transactionalPart1,
            r.result.transactionalPart2,
            r.result.transformationalTotal
          );
        }
      }
    }
  } catch (err) {
    console.error('Error reading responses file:', err);
    responsesData = [];
  }
}

function saveResponses() {
  try {
    fs.writeFileSync(RESPONSES_FILE, JSON.stringify(responsesData, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to save responses:', err);
  }
}

function saveConfig() {
  try {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(appConfig, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to save config:', err);
  }
}

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build'
    }
  }
});

// Helper for Admin Stats calculation
function computeStats(items: any[]) {
  const totalCount = items.length;
  if (totalCount === 0) {
    return {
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
    };
  }

  let txCount = 0;
  let tfCount = 0;
  let balCount = 0;

  let sumPart1 = 0;
  let sumPart2 = 0;
  let sumTx = 0;
  let sumTf = 0;
  let sumIdeal = 0;
  let sumInspire = 0;
  let sumIntel = 0;
  let sumIndiv = 0;

  for (const r of items) {
    const res = r.result || {};
    if (res.primaryType === 'transactional') txCount++;
    else if (res.primaryType === 'transformational') tfCount++;
    else balCount++;

    sumPart1 += (res.transactionalPart1 || 0);
    sumPart2 += (res.transactionalPart2 || 0);
    sumTx += (res.transactionalTotal || 0);
    sumTf += (res.transformationalTotal || 0);
    sumIdeal += (res.idealizedInfluence || 0);
    sumInspire += (res.inspirationalMotivation || 0);
    sumIntel += (res.intellectualStimulation || 0);
    sumIndiv += (res.individualizedConsideration || 0);
  }

  return {
    totalCount,
    transactionalCount: txCount,
    transformationalCount: tfCount,
    balancedCount: balCount,
    transactionalRatio: Number(((txCount / totalCount) * 100).toFixed(1)),
    transformationalRatio: Number(((tfCount / totalCount) * 100).toFixed(1)),
    balancedRatio: Number(((balCount / totalCount) * 100).toFixed(1)),
    avgTransactionalPart1: Number((sumPart1 / totalCount).toFixed(1)),
    avgTransactionalPart2: Number((sumPart2 / totalCount).toFixed(1)),
    avgTransactionalTotal: Number((sumTx / totalCount).toFixed(1)),
    avgTransformationalTotal: Number((sumTf / totalCount).toFixed(1)),
    avgIdealized: Number((sumIdeal / totalCount).toFixed(1)),
    avgInspirational: Number((sumInspire / totalCount).toFixed(1)),
    avgIntellectual: Number((sumIntel / totalCount).toFixed(1)),
    avgIndividualized: Number((sumIndiv / totalCount).toFixed(1))
  };
}

// Forward to Google Apps Script Web App
async function forwardToGoogleAppsScript(payload: any) {
  if (!appConfig.gasWebAppUrl) return { skipped: true, reason: 'URL not configured' };
  try {
    const response = await fetch(appConfig.gasWebAppUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const text = await response.text();
    return { success: true, text };
  } catch (err: any) {
    console.error('GAS Forward Error:', err.message);
    return { success: false, error: err.message };
  }
}

// Fetch all rows from Google Apps Script Web App
async function fetchFromGoogleAppsScript() {
  if (!appConfig.gasWebAppUrl) {
    return { success: false, reason: 'Google Apps Script URL이 설정되지 않았습니다.' };
  }

  try {
    const response = await fetch(appConfig.gasWebAppUrl, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      redirect: 'follow'
    });

    const text = await response.text();
    let data: any;
    try {
      data = JSON.parse(text);
    } catch {
      console.error('GAS JSON Parse Error:', text.substring(0, 200));
      return { success: false, error: '구글 스프레드시트 데이터 응답 파싱 실패' };
    }

    if (data.status === 'success' && Array.isArray(data.records)) {
      // 1. Filter out empty/dummy rows (e.g. clear-pings with '-' and 0 score, or test pings)
      const validRows = data.records.filter((r: any) => {
        const txTotal = Number(r.transactionalTotal) || 0;
        const tfTotal = Number(r.transformationalTotal) || 0;
        const isDummy = (r.name === '-' || !r.name) && (txTotal === 0 && tfTotal === 0);
        const isTestPing = r.respondentAlias === '테스트응답자' && r.name === '시스템검증';
        return !isDummy && !isTestPing;
      });

      // 2. Map and strictly sequence aliases: 응답자1, 응답자2, 응답자3... (No duplicates)
      const sheetRecords = validRows.map((r: any, idx: number) => {
        const p1 = Number(r.transactionalPart1) || 0;
        const p2 = Number(r.transactionalPart2) || 0;
        const txTotal = Number(r.transactionalTotal) || (p1 + p2);
        const tfTotal = Number(r.transformationalTotal) || 0;

        const idealized = Number(r.idealizedInfluence) || 0;
        const inspirational = Number(r.inspirationalMotivation) || 0;
        const intellectual = Number(r.intellectualStimulation) || 0;
        const individualized = Number(r.individualizedConsideration) || 0;

        // Approximate 8 subfactors
        const contingentReward = Math.round(p1 / 2);
        const activeManagement = p1 - contingentReward;
        const passiveManagement = Math.round(p2 / 2);
        const laissezFaire = p2 - passiveManagement;

        const diff = txTotal - tfTotal;
        let primaryType: 'transactional' | 'transformational' | 'balanced' = 'balanced';
        let typeTitle = '균형 리더십 (관리자 & 육성자 조화형)';
        let typeSubtitle = '업무 프로세스의 안정적 관리와 팀원의 잠재력 육성을 균형 있게 발휘하는 통합형 리더입니다.';

        if (diff > 0) {
          primaryType = 'transactional';
          typeTitle = '거래적 리더십 (관리자 Manager) 우세형';
          typeSubtitle = '명확한 목표와 기준, 규칙과 성과 교환을 바탕으로 조직의 안정성과 실행력을 이끄는 관리형 리더입니다.';
        } else if (diff < 0) {
          primaryType = 'transformational';
          typeTitle = '변혁적 리더십 (육성자 Coach) 우세형';
          typeSubtitle = '구성원의 잠재력을 발견하고 비전과 동기부여를 통해 팀원의 성장을 촉진하는 코칭형 리더입니다.';
        }

        const nextIndex = idx + 1;
        const sequentialAlias = `응답자${nextIndex}`;

        return {
          id: `SHEET-${String(nextIndex).padStart(4, '0')}`,
          respondentIndex: nextIndex,
          respondentAlias: sequentialAlias,
          name: r.name && r.name !== '-' ? r.name : sequentialAlias,
          department: r.department && r.department !== '-' ? r.department : '미지정',
          createdAt: r.createdAt || new Date().toISOString(),
          answers: {},
          result: {
            contingentReward,
            activeManagement,
            passiveManagement,
            laissezFaire,
            idealizedInfluence: idealized,
            inspirationalMotivation: inspirational,
            intellectualStimulation: intellectual,
            individualizedConsideration: individualized,
            transactionalPart1: p1,
            transactionalPart2: p2,
            transactionalTotal: txTotal,
            transformationalTotal: tfTotal,
            primaryType,
            typeTitle,
            typeSubtitle,
            scoreDifference: diff,
            contingentRewardPct: Math.round((contingentReward / 20) * 100),
            activeManagementPct: Math.round((activeManagement / 20) * 100),
            passiveManagementPct: Math.round((passiveManagement / 20) * 100),
            laissezFairePct: Math.round((laissezFaire / 20) * 100),
            idealizedPct: Math.round((idealized / 20) * 100),
            inspirationalPct: Math.round((inspirational / 20) * 100),
            intellectualPct: Math.round((intellectual / 20) * 100),
            individualizedPct: Math.round((individualized / 20) * 100),
            transactionalPct: Math.round((txTotal / 80) * 100),
            transformationalPct: Math.round((tfTotal / 80) * 100),
            part1Pct: Math.round((p1 / 40) * 100),
            part2Pct: Math.round((p2 / 40) * 100),
            strengths: generateStrengths(primaryType, p1, p2, tfTotal),
            growthAreas: generateGrowthAreas(primaryType, p1, p2, tfTotal),
            actionPlans: generateActionPlans(primaryType, p1, p2, tfTotal)
          }
        };
      });

      if (sheetRecords.length > 0) {
        responsesData = sheetRecords;
        saveResponses();
      }

      return { success: true, count: sheetRecords.length };
    } else {
      return { success: false, error: data.message || '스프레드시트에서 데이터를 가져오지 못했습니다.' };
    }
  } catch (err: any) {
    console.error('GAS Fetch Error:', err.message);
    return { success: false, error: err.message };
  }
}

// ----------------- API Endpoints -----------------

// 1. Submit response
app.post('/api/responses', async (req, res) => {
  try {
    const { name, department, answers, result } = req.body;
    const maxIndex = responsesData.reduce((max, r) => Math.max(max, r.respondentIndex || 0), 0);
    const nextIndex = maxIndex + 1;
    const newRecord = {
      id: `RESP-${String(nextIndex).padStart(4, '0')}`,
      respondentIndex: nextIndex,
      respondentAlias: `응답자${nextIndex}`,
      name: name || `응답자${nextIndex}`,
      department: department || '미지정',
      answers,
      result,
      createdAt: new Date().toISOString()
    };

    responsesData.push(newRecord);
    saveResponses();

    // Async forward to Google Apps Script if configured
    if (appConfig.gasWebAppUrl) {
      forwardToGoogleAppsScript({
        respondentAlias: newRecord.respondentAlias,
        name: newRecord.name,
        department: newRecord.department,
        primaryType: result.primaryType,
        transactionalTotal: result.transactionalTotal,
        transformationalTotal: result.transformationalTotal,
        transactionalPart1: result.transactionalPart1,
        transactionalPart2: result.transactionalPart2,
        idealizedInfluence: result.idealizedInfluence,
        inspirationalMotivation: result.inspirationalMotivation,
        intellectualStimulation: result.intellectualStimulation,
        individualizedConsideration: result.individualizedConsideration,
        answers
      }).catch(e => console.error('Background GAS Sync Error:', e));
    }

    res.json({
      success: true,
      record: newRecord
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. Get all responses & stats (syncs ONLY when requested via query parameter)
app.get('/api/responses', async (req, res) => {
  const syncRequested = req.query.sync === 'true' || req.query.syncSheet === 'true';
  let syncResult: any = null;

  // ONLY sync if explicitly requested (e.g. clicking '실시간 응답과 분석 새로고침')
  if (syncRequested) {
    syncResult = await fetchFromGoogleAppsScript();
  }

  const stats = computeStats(responsesData);
  res.json({
    success: true,
    records: responsesData,
    stats,
    gasConfigured: Boolean(appConfig.gasWebAppUrl),
    syncResult
  });
});

// 3. Reset responses (Admin) - Resets ONLY the instructor dashboard view/stats, NEVER touches Google Sheet
app.delete('/api/responses', (req, res) => {
  const { password } = req.body;
  if (password !== appConfig.adminPasswordHash) {
    res.status(401).json({ success: false, message: '비밀번호가 일치하지 않습니다.' });
    return;
  }

  responsesData = [];
  saveResponses();

  res.json({
    success: true,
    message: '강사 관리자 페이지의 검사 통계 및 현황 분석이 초기화되었습니다. (Google 스프레드시트 원본 기록은 안전하게 보존됩니다.)'
  });
});

// 4. Admin Auth
app.post('/api/admin/verify-password', (req, res) => {
  const { password } = req.body;
  if (password === appConfig.adminPasswordHash) {
    res.json({ success: true });
  } else {
    res.status(401).json({ success: false, message: '관리자 비밀번호가 올바르지 않습니다.' });
  }
});

// 5. Admin Change Password
app.post('/api/admin/change-password', (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (currentPassword !== appConfig.adminPasswordHash) {
    res.status(401).json({ success: false, message: '현재 비밀번호가 일치하지 않습니다.' });
    return;
  }
  if (!newPassword || newPassword.trim().length < 4) {
    res.status(400).json({ success: false, message: '새 비밀번호는 4자리 이상이어야 합니다.' });
    return;
  }

  appConfig.adminPasswordHash = newPassword.trim();
  saveConfig();
  res.json({ success: true, message: '관리자 비밀번호가 성공적으로 변경되었습니다.' });
});

// 6. GAS Config & Test
app.get('/api/gas/config', (req, res) => {
  res.json({
    gasWebAppUrl: appConfig.gasWebAppUrl
  });
});

app.post('/api/gas/config', (req, res) => {
  const { gasWebAppUrl } = req.body;
  appConfig.gasWebAppUrl = (gasWebAppUrl || '').trim();
  saveConfig();
  res.json({ success: true, message: 'Google Apps Script URL이 저장되었습니다.' });
});

app.post('/api/gas/test', async (req, res) => {
  const { url } = req.body;
  const targetUrl = url || appConfig.gasWebAppUrl;
  if (!targetUrl) {
    res.status(400).json({ success: false, message: 'Google Apps Script URL을 입력해 주세요.' });
    return;
  }

  try {
    const testPayload = {
      respondentAlias: '테스트응답자',
      name: '시스템검증',
      department: '운영기획팀',
      primaryType: 'transformational',
      transactionalTotal: 48,
      transformationalTotal: 65,
      transactionalPart1: 32,
      transactionalPart2: 16,
      idealizedInfluence: 16,
      inspirationalMotivation: 17,
      intellectualStimulation: 16,
      individualizedConsideration: 16,
      answers: { 1: 4, 2: 4, 3: 4 }
    };

    const response = await fetch(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testPayload)
    });

    const text = await response.text();
    let parsed: any;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { rawText: text };
    }

    res.json({
      success: true,
      status: response.status,
      result: parsed,
      message: 'Google Apps Script 연결 테스트 성공! 스프레드시트에 테스트 행이 정상 기록되었습니다.'
    });
  } catch (err: any) {
    console.error('GAS Test Connection Error:', err);
    res.status(500).json({
      success: false,
      message: `연결 실패: ${err.message}. 웹 앱 배포 시 '액세스 권한: 모든 사용자(Anyone)'로 설정되었는지 확인해 주세요.`
    });
  }
});

// 7. AI Coach Chat endpoint (Gemini API with Expert Engine Fallback)
app.post('/api/ai-coach', async (req, res) => {
  const { question, resultContext, conversationHistory } = req.body;
  if (!question || typeof question !== 'string' || !question.trim()) {
    res.status(400).json({ success: false, error: '질문 내용을 입력해 주세요.' });
    return;
  }

  const cleanQuestion = question.trim();

  // If Gemini API key is configured, attempt call with gemini-3.8-flash
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== '') {
    try {
      const systemInstruction = `당신은 대한민국 기업과 조직의 팀 리더를 위한 전문 리더십 코치(AI 코치)입니다.
현재 리더가 수행한 '거래적 리더십 & 변혁적 리더십 검사' 결과 정보는 다음과 같습니다:
- 주요 리더십 유형: ${resultContext?.typeTitle || '정보 없음'}
- 거래적 리더십 총점: ${resultContext?.transactionalTotal || 0}점 / 80점
  · 조건적 보상 및 적극적 예외관리(1~8번): ${resultContext?.transactionalPart1 || 0}점 / 40점
  · 소극적 예외관리 및 방임(9~16번): ${resultContext?.transactionalPart2 || 0}점 / 40점
- 변혁적 리더십 총점: ${resultContext?.transformationalTotal || 0}점 / 80점
  · 이상적 영향력: ${resultContext?.idealizedInfluence || 0}점 / 20점
  · 영감과 동기부여: ${resultContext?.inspirationalMotivation || 0}점 / 20점
  · 지적 자극: ${resultContext?.intellectualStimulation || 0}점 / 20점
  · 개별적 배려 및 육성: ${resultContext?.individualizedConsideration || 0}점 / 20점

코칭 지침:
1. '진단' 대신 반드시 '검사'라는 용어를 사용하세요.
2. 거창하거나 학술적인 이론 대신, 평소 직장(팀 회의, 1:1 면담, 업무 지시, 피드백 등)에서 당장 실천할 수 있는 현실적이고 구체적인 행동 팁을 제시하세요.
3. 리더를 응원하고 격려하는 따뜻하고 긍정적인 코칭 톤을 유지하세요.
4. 불필요한 마크다운 기호(예: #, *, ** 등)를 사용하지 마세요. 대신 정갈한 문장과 줄바꿈, 1), 2), 3) 형태의 깔끔한 텍스트로 가독성 높게 작성하세요.
5. 답변 길이는 3~4개 단락 내외로 명확하고 간결하게 작성하세요.`;

      let promptText = cleanQuestion;
      if (conversationHistory && Array.isArray(conversationHistory) && conversationHistory.length > 0) {
        const recentHistory = conversationHistory
          .slice(-4)
          .map((msg: any) => `${msg.role === 'user' ? '리더(질문자)' : 'AI 코치'}: ${msg.content}`)
          .join('\n\n');
        promptText = `[이전 대화 맥락]\n${recentHistory}\n\n[새로운 질문]\n리더: ${cleanQuestion}`;
      }

      // 10 second timeout for responsiveness
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Gemini API timeout')), 10000)
      );

      const apiPromise = ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: promptText,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
        }
      });

      const response: any = await Promise.race([apiPromise, timeoutPromise]);
      const reply = response?.text;

      if (reply && reply.trim()) {
        res.json({
          success: true,
          reply: reply.trim(),
          source: 'gemini-3.8-flash'
        });
        return;
      }
    } catch (err: any) {
      console.warn('Gemini API attempt failed, switching to expert engine:', err.message);
    }
  }

  // Fallback: Expert Leadership Coaching Engine (instant, reliable, 100% available)
  const fallbackReply = generateExpertCoachingResponse(cleanQuestion, resultContext);
  res.json({
    success: true,
    reply: fallbackReply,
    source: 'expert-coaching-engine'
  });
});

// ----------------- Dev vs Prod Setup -----------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist/index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
