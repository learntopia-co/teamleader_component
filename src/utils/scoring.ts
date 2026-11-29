/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AssessmentResult, ScoreValue } from '../types.ts';

export function generateStrengths(
  primaryType: 'transactional' | 'transformational' | 'balanced',
  p1: number,
  p2: number,
  transformationalTotal: number
): string[] {
  const strengths: string[] = [];

  // Analyze Section 1: 조건적 보상 & 적극적 예외관리
  if (p1 >= 28) {
    strengths.push('목표 설정 및 성과 기대치가 명확하여 팀원들이 해야 할 일과 기준을 혼선 없이 파악합니다.');
  }

  // Analyze Section 2: 소극적 예외관리 & 방임
  if (p2 <= 22) {
    strengths.push('문제 발생 시 회피하지 않고 팀원들의 업무 지원 요청에 책임감 있게 응답하고 있습니다.');
  }

  // Analyze Section 3: 변혁적 리더십
  if (transformationalTotal >= 56) {
    strengths.push('팀의 비전을 제시하고 팀원 각자의 강점과 인격을 존중하며 긍정적 영향력을 미치고 있습니다.');
  }

  if (primaryType === 'balanced') {
    strengths.push('체계적인 과업 관리와 팀원의 잠재력 육성을 균형 있게 조화시키는 다면적 리더십을 보유하고 있습니다.');
  } else if (primaryType === 'transactional' && strengths.length === 0) {
    strengths.push('업무 프로세스의 안정성과 규칙 준수, 성과 달성을 이끄는 견고한 관리 기준을 갖추고 있습니다.');
  } else if (primaryType === 'transformational' && strengths.length === 0) {
    strengths.push('팀원들에게 영감을 불어넣고 도전적 목표를 향해 자발적 몰입을 이끌어내는 동기부여 역량이 뛰어납니다.');
  }

  if (strengths.length === 0) {
    strengths.push('팀의 기본적인 업무 흐름을 유지하며 과업 수행에 필요한 역할을 충실히 수행하고 있습니다.');
  }

  return strengths;
}

export function generateGrowthAreas(
  primaryType: 'transactional' | 'transformational' | 'balanced',
  p1: number,
  p2: number,
  transformationalTotal: number
): string[] {
  const growthAreas: string[] = [];

  if (p1 <= 22) {
    growthAreas.push('목표 달성 시 적절한 보상과 감사의 피드백이 부족하거나 업무 기준이 모호하게 전달될 수 있습니다.');
  }

  if (p2 >= 24) {
    growthAreas.push('문제가 커진 후에 개입하거나 의사결정 타이밍을 늦추어 팀원이 혼자 부담을 떠안을 위험이 있습니다.');
  }

  if (transformationalTotal < 56) {
    growthAreas.push('단기 성과 통제에 집중하느라 팀원 개개인의 중장기 역량 개발과 강점 발견에 할애하는 시간이 다소 적습니다.');
  }

  if (primaryType === 'transactional' && growthAreas.length === 0) {
    growthAreas.push('현재의 규칙과 통제 중심 관리에서 팀원의 자율성과 창의성을 자극하는 코칭 대화 비중을 넓혀보세요.');
  } else if (primaryType === 'transformational' && growthAreas.length === 0) {
    growthAreas.push('원대한 비전 제시와 함께 구체적인 업무 진행 기준과 사전 점검 프로세스를 정밀하게 보완해 보세요.');
  }

  if (growthAreas.length === 0) {
    growthAreas.push('현재의 안정적인 관리 역량을 바탕으로 팀원의 자율성과 주도성을 조금 더 높여볼 여지가 있습니다.');
  }

  return growthAreas;
}

export function generateActionPlans(
  primaryType: 'transactional' | 'transformational' | 'balanced',
  p1: number,
  p2: number,
  transformationalTotal: number
): { category: string; action: string; workplaceTip: string }[] {
  const actionPlans: { category: string; action: string; workplaceTip: string }[] = [];

  // Practical Action Plans based on results
  if (primaryType === 'transactional') {
    actionPlans.push({
      category: '육성자 코칭 대화법',
      action: '지시형 소통을 질문형 코칭 대화로 전환하기',
      workplaceTip: '회의나 보고 자리에서 "이렇게 하세요"라고 바로 답을 주는 대신, "이 문제에 대해 어떤 방안을 먼저 생각해 보았나요?"라고 팀원의 의견을 먼저 묻는 질문 1개를 실천해 보세요.'
    });
    actionPlans.push({
      category: '실시간 피드백',
      action: '결과 중심 지적에서 과정에 대한 즉시 인정으로 전환',
      workplaceTip: '결과가 완료될 때까지 기다렸다가 실수나 오류를 점검하기보다는, 프로젝트 중간 점검 시점에 팀원의 노력과 진척된 부분에 대해 구체적인 인정 한마디를 건네보세요.'
    });
    actionPlans.push({
      category: '개별 맞춤 육성',
      action: '월 1회 15분 개별 성장 1:1 면담 도입',
      workplaceTip: '업무 진척도 체크가 아닌, 팀원이 올해 어떤 역량을 키우고 싶고 어떤 도전 과제를 희망하는지 이야기 나누는 15분 면담을 캘린더에 예약해 보세요.'
    });
  } else if (primaryType === 'transformational') {
    actionPlans.push({
      category: '실행력 강화',
      action: '영감과 비전을 구체적인 마일스톤과 행동 지침으로 구체화',
      workplaceTip: '팀원들에게 열정적인 비전을 공유한 뒤, 각 팀원이 이번 주에 실행해야 할 핵심 산출물 1~2개를 명확히 합의하여 비전이 공허해지지 않도록 연결해 주세요.'
    });
    actionPlans.push({
      category: '관리 기준 확립',
      action: '핵심 업무 품질 기준(Ground Rules) 공동 수립',
      workplaceTip: '자율성을 부여하되, 팀원과 함께 "최종 납기 2일 전 초안 공유" 등 팀 공통의 업무 약속을 정의해 관리 불안감과 재작업 리스크를 줄이세요.'
    });
    actionPlans.push({
      category: '균형 잡힌 인정',
      action: '노력에 상응하는 실질적 지원과 교환 확인',
      workplaceTip: '정서적 격려뿐만 아니라, 팀원이 헌신한 노력에 맞춰 필요한 장비, 예산, 유관부서 조율 등 실질적 보조를 아끼지 마세요.'
    });
  } else {
    actionPlans.push({
      category: '상황 대응 리더십',
      action: '팀원의 숙련도와 과업 특성에 따른 차별화된 리더십 발휘',
      workplaceTip: '신규 입사자나 익숙지 않은 프로젝트에는 명확한 기준과 중간 점검(관리자 역할)을, 숙련된 팀원에게는 새로운 방식의 시도와 권한 위임(육성자 역할)을 유연하게 적용해 보세요.'
    });
    actionPlans.push({
      category: '피드백 루프 개선',
      action: '정기적인 피어 피드백과 회고 미팅 운영',
      workplaceTip: '격주 단위로 진행하는 30분 프로젝트 회고에서 "좋았던 점(Keep)", "개선할 점(Problem)", "새로 시도할 점(Try)"을 공유하는 자리를 마련하세요.'
    });
    actionPlans.push({
      category: '역량 중심 코칭',
      action: '팀원의 강점과 과업 매칭 최적화',
      workplaceTip: '팀원 개개인이 가장 흥미를 느끼고 역량을 발휘할 수 있는 강점 영역을 파악하여 분기별 신규 프로젝트에 우선 배정해 보세요.'
    });
  }

  // Additional action plan if passive management score is elevated
  if (p2 >= 22) {
    actionPlans.push({
      category: '선제적 위험 관리',
      action: '문제 심각화 전 주간 정례 허들(Huddle)로 애로사항 조기 해결',
      workplaceTip: '매주 월요일 10분 동안 "현재 업무에서 병목이나 지원이 필요한 부분은 무엇인가?"를 가볍게 확인하여 문제가 곪기 전에 즉시 지원하세요.'
    });
  }

  return actionPlans;
}

export function calculateAssessmentResult(answers: Record<number, ScoreValue>): AssessmentResult {
  let f1 = 0; // 1~4: 조건적 보상
  let f2 = 0; // 5~8: 적극적 예외관리
  let f3 = 0; // 9~12: 소극적 예외관리
  let f4 = 0; // 13~16: 방임
  let f5 = 0; // 17~20: 이상적 영향력
  let f6 = 0; // 21~24: 영감과 동기부여
  let f7 = 0; // 25~28: 지적 자극
  let f8 = 0; // 29~32: 개별적 배려

  for (let i = 1; i <= 32; i++) {
    const val = answers[i] || 3;
    if (i >= 1 && i <= 4) f1 += val;
    else if (i >= 5 && i <= 8) f2 += val;
    else if (i >= 9 && i <= 12) f3 += val;
    else if (i >= 13 && i <= 16) f4 += val;
    else if (i >= 17 && i <= 20) f5 += val;
    else if (i >= 21 && i <= 24) f6 += val;
    else if (i >= 25 && i <= 28) f7 += val;
    else if (i >= 29 && i <= 32) f8 += val;
  }

  const p1 = f1 + f2; // 1~8
  const p2 = f3 + f4; // 9~16
  const transactionalTotal = p1 + p2;
  const transformationalTotal = f5 + f6 + f7 + f8;
  const diff = transactionalTotal - transformationalTotal;

  let primaryType: 'transactional' | 'transformational' | 'balanced';
  let typeTitle: string;
  let typeSubtitle: string;

  if (diff > 0) {
    primaryType = 'transactional';
    typeTitle = '거래적 리더십 (관리자 Manager) 우세형';
    typeSubtitle = '명확한 목표와 기준, 규칙과 성과 교환을 바탕으로 조직의 안정성과 실행력을 이끄는 관리형 리더입니다.';
  } else if (diff < 0) {
    primaryType = 'transformational';
    typeTitle = '변혁적 리더십 (육성자 Coach) 우세형';
    typeSubtitle = '구성원의 잠재력을 발견하고 비전과 동기부여를 통해 팀원의 성장을 촉진하는 코칭형 리더입니다.';
  } else {
    primaryType = 'balanced';
    typeTitle = '균형 리더십 (관리자 & 육성자 조화형)';
    typeSubtitle = '업무 프로세스의 안정적 관리와 팀원의 잠재력 육성을 균형 있게 발휘하는 통합형 리더입니다.';
  }

  // Percentages (0~100)
  const contingentRewardPct = Math.round((f1 / 20) * 100);
  const activeManagementPct = Math.round((f2 / 20) * 100);
  const passiveManagementPct = Math.round((f3 / 20) * 100);
  const laissezFairePct = Math.round((f4 / 20) * 100);
  const idealizedPct = Math.round((f5 / 20) * 100);
  const inspirationalPct = Math.round((f6 / 20) * 100);
  const intellectualPct = Math.round((f7 / 20) * 100);
  const individualizedPct = Math.round((f8 / 20) * 100);

  const transactionalPct = Math.round((transactionalTotal / 80) * 100);
  const transformationalPct = Math.round((transformationalTotal / 80) * 100);
  const part1Pct = Math.round((p1 / 40) * 100);
  const part2Pct = Math.round((p2 / 40) * 100);

  const strengths = generateStrengths(primaryType, p1, p2, transformationalTotal);
  const growthAreas = generateGrowthAreas(primaryType, p1, p2, transformationalTotal);
  const actionPlans = generateActionPlans(primaryType, p1, p2, transformationalTotal);

  return {
    contingentReward: f1,
    activeManagement: f2,
    passiveManagement: f3,
    laissezFaire: f4,
    idealizedInfluence: f5,
    inspirationalMotivation: f6,
    intellectualStimulation: f7,
    individualizedConsideration: f8,
    transactionalPart1: p1,
    transactionalPart2: p2,
    transactionalTotal,
    transformationalTotal,
    primaryType,
    typeTitle,
    typeSubtitle,
    scoreDifference: diff,
    contingentRewardPct,
    activeManagementPct,
    passiveManagementPct,
    laissezFairePct,
    idealizedPct,
    inspirationalPct,
    intellectualPct,
    individualizedPct,
    transactionalPct,
    transformationalPct,
    part1Pct,
    part2Pct,
    strengths,
    growthAreas,
    actionPlans
  };
}

export function generateMockAnswers(seedType: 'transactional' | 'transformational' | 'balanced' = 'transformational'): Record<number, ScoreValue> {
  const answers: Record<number, ScoreValue> = {};

  for (let i = 1; i <= 32; i++) {
    if (seedType === 'transactional') {
      if (i >= 1 && i <= 8) {
        answers[i] = (Math.floor(Math.random() * 2) + 4) as ScoreValue; // 4 or 5
      } else if (i >= 9 && i <= 16) {
        answers[i] = (Math.floor(Math.random() * 3) + 2) as ScoreValue; // 2, 3, or 4
      } else {
        answers[i] = (Math.floor(Math.random() * 3) + 2) as ScoreValue; // 2, 3, or 4
      }
    } else if (seedType === 'transformational') {
      if (i >= 1 && i <= 8) {
        answers[i] = (Math.floor(Math.random() * 3) + 2) as ScoreValue; // 2, 3, or 4
      } else if (i >= 9 && i <= 16) {
        answers[i] = (Math.floor(Math.random() * 2) + 1) as ScoreValue; // 1 or 2
      } else {
        answers[i] = (Math.floor(Math.random() * 2) + 4) as ScoreValue; // 4 or 5
      }
    } else {
      // Balanced
      answers[i] = (Math.floor(Math.random() * 3) + 3) as ScoreValue; // 3, 4, or 5
    }
  }

  return answers;
}
