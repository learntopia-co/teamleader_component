/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Question {
  id: number;
  text: string;
  category: 'transactional_1' | 'transactional_2' | 'transformational';
  categoryLabel: string;
  subCategory: string;
}

export type ScoreValue = 1 | 2 | 3 | 4 | 5;

export interface AssessmentResult {
  // Raw scores - 8 Factors (4 items each, 4~20 points)
  contingentReward: number; // Q1~4 (조건적 보상)
  activeManagement: number; // Q5~8 (적극적 예외관리)
  passiveManagement: number; // Q9~12 (소극적 예외관리)
  laissezFaire: number; // Q13~16 (방임)
  idealizedInfluence: number; // Q17~20 (이상적 영향력)
  inspirationalMotivation: number; // Q21~24 (영감과 동기부여)
  intellectualStimulation: number; // Q25~28 (지적 자극)
  individualizedConsideration: number; // Q29~32 (개별적 배려/육성)

  // Aggregated Part Scores
  transactionalPart1: number; // Q1~8 (조건적 보상 + 적극적 예외관리)
  transactionalPart2: number; // Q9~16 (소극적 예외관리 + 방임)
  transactionalTotal: number; // Q1~16 (16~80)
  transformationalTotal: number; // Q17~32 (16~80)

  // Interpretation
  primaryType: 'transactional' | 'transformational' | 'balanced';
  typeTitle: string;
  typeSubtitle: string;
  scoreDifference: number; // transactional - transformational

  // Percentages & Normalized scores (0~100)
  contingentRewardPct: number;
  activeManagementPct: number;
  passiveManagementPct: number;
  laissezFairePct: number;
  idealizedPct: number;
  inspirationalPct: number;
  intellectualPct: number;
  individualizedPct: number;
  transactionalPct: number;
  transformationalPct: number;
  part1Pct: number;
  part2Pct: number;

  // Practical coaching points
  strengths: string[];
  growthAreas: string[];
  actionPlans: {
    category: string;
    action: string;
    workplaceTip: string;
  }[];
}

export interface RespondentRecord {
  id: string; // e.g. "RESP-001"
  respondentIndex: number; // 1, 2, 3...
  respondentAlias: string; // "응답자1", "응답자2"
  name: string; // Learner name
  department: string; // Learner department
  answers: Record<number, ScoreValue>;
  result: AssessmentResult;
  createdAt: string;
}

export interface AdminStats {
  totalCount: number;
  transactionalCount: number;
  transformationalCount: number;
  balancedCount: number;
  transactionalRatio: number; // e.g. 62.5
  transformationalRatio: number; // e.g. 37.5
  balancedRatio: number;
  avgTransactionalPart1: number;
  avgTransactionalPart2: number;
  avgTransactionalTotal: number;
  avgTransformationalTotal: number;
  avgIdealized: number;
  avgInspirational: number;
  avgIntellectual: number;
  avgIndividualized: number;
}

export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
