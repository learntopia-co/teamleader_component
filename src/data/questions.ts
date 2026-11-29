/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Question } from '../types.ts';

export const QUESTIONS: Question[] = [
  // 1~8번: 거래적 리더십 - 조건적 보상, 적극적 예외관리
  {
    id: 1,
    text: '부하직원이 노력한 것을 봐서 그만큼 도움을 준다.',
    category: 'transactional_1',
    categoryLabel: '조건적 보상 / 적극적 예외관리',
    subCategory: '조건적 보상'
  },
  {
    id: 2,
    text: '일을 하는데 있어 누가 얼마나 기여했는지 구체적으로 따진다.',
    category: 'transactional_1',
    categoryLabel: '조건적 보상 / 적극적 예외관리',
    subCategory: '조건적 보상'
  },
  {
    id: 3,
    text: '목표를 달성하면 무엇을 받을 수 있는지를 분명하게 한다.',
    category: 'transactional_1',
    categoryLabel: '조건적 보상 / 적극적 예외관리',
    subCategory: '조건적 보상'
  },
  {
    id: 4,
    text: '부하직원이 목표를 달성하면 만족스러움을 표현한다.',
    category: 'transactional_1',
    categoryLabel: '조건적 보상 / 적극적 예외관리',
    subCategory: '조건적 보상'
  },
  {
    id: 5,
    text: '기준에서 이탈하거나 불규칙한 것 그리고 잘못된 것에 주의를 기울인다.',
    category: 'transactional_1',
    categoryLabel: '조건적 보상 / 적극적 예외관리',
    subCategory: '적극적 예외관리'
  },
  {
    id: 6,
    text: '실수, 불평, 실패를 처리하는데 집중한다.',
    category: 'transactional_1',
    categoryLabel: '조건적 보상 / 적극적 예외관리',
    subCategory: '적극적 예외관리'
  },
  {
    id: 7,
    text: '실수가 발생할 수 있는 모든 과정을 놓치지 않으려고 예의주시한다.',
    category: 'transactional_1',
    categoryLabel: '조건적 보상 / 적극적 예외관리',
    subCategory: '적극적 예외관리'
  },
  {
    id: 8,
    text: '기준에 못 미쳐서 실패하는 것을 예방하기 위해 온 힘을 집중한다.',
    category: 'transactional_1',
    categoryLabel: '조건적 보상 / 적극적 예외관리',
    subCategory: '적극적 예외관리'
  },

  // 9~16번: 거래적 리더십 - 소극적 예외관리, 방임
  {
    id: 9,
    text: '문제가 심각해지기 전까지 개입하지 않는다.',
    category: 'transactional_2',
    categoryLabel: '소극적 예외관리 / 방임',
    subCategory: '소극적 예외관리'
  },
  {
    id: 10,
    text: '일이 잘못되기 전까지 기다리다가 일이 잘못된 후에 바로 잡기 위한 행동을 한다.',
    category: 'transactional_2',
    categoryLabel: '소극적 예외관리 / 방임',
    subCategory: '소극적 예외관리'
  },
  {
    id: 11,
    text: '잘못된 것이 없다면 미리부터 고치려고 할 필요가 없다는 확고한 신념을 보여준다.',
    category: 'transactional_2',
    categoryLabel: '소극적 예외관리 / 방임',
    subCategory: '소극적 예외관리'
  },
  {
    id: 12,
    text: '만성적인 문제가 되어서야 내가 나선다.',
    category: 'transactional_2',
    categoryLabel: '소극적 예외관리 / 방임',
    subCategory: '소극적 예외관리'
  },
  {
    id: 13,
    text: '중요한 문제가 발생하더라도 개입하기를 꺼려하고 피한다.',
    category: 'transactional_2',
    categoryLabel: '소극적 예외관리 / 방임',
    subCategory: '방임적 관리'
  },
  {
    id: 14,
    text: '부하들이 필요로 할 때라도 자리를 비운다.',
    category: 'transactional_2',
    categoryLabel: '소극적 예외관리 / 방임',
    subCategory: '방임적 관리'
  },
  {
    id: 15,
    text: '의사결정하기를 꺼려하며 회피한다.',
    category: 'transactional_2',
    categoryLabel: '소극적 예외관리 / 방임',
    subCategory: '방임적 관리'
  },
  {
    id: 16,
    text: '긴급한 질문에 대해 제때 응답하지 않는다.',
    category: 'transactional_2',
    categoryLabel: '소극적 예외관리 / 방임',
    subCategory: '방임적 관리'
  },

  // 17~32번: 변혁적 리더십
  // 17~20번: 이상적 영향력
  {
    id: 17,
    text: '나 자신과 함께 하게 된 것에 대해 자부심을 갖게 한다.',
    category: 'transformational',
    categoryLabel: '변혁적 리더십',
    subCategory: '이상적 영향력'
  },
  {
    id: 18,
    text: '나는 정말 중요한 가치와 신념들을 말한다.',
    category: 'transformational',
    categoryLabel: '변혁적 리더십',
    subCategory: '이상적 영향력'
  },
  {
    id: 19,
    text: '개인적 이익을 넘어서 집단 전체의 이익을 생각한다.',
    category: 'transformational',
    categoryLabel: '변혁적 리더십',
    subCategory: '이상적 영향력'
  },
  {
    id: 20,
    text: '나는 의사결정을 함에 있어 도덕적, 윤리적으로 어떤 결과를 가져올지 생각한다.',
    category: 'transformational',
    categoryLabel: '변혁적 리더십',
    subCategory: '이상적 영향력'
  },

  // 21~24번: 영감과 동기부여
  {
    id: 21,
    text: '미래에 대해서 낙관적으로 이야기한다.',
    category: 'transformational',
    categoryLabel: '변혁적 리더십',
    subCategory: '영감과 동기부여'
  },
  {
    id: 22,
    text: '어떤 일을 달성해야 하는지에 대해 열정적으로 이야기한다.',
    category: 'transformational',
    categoryLabel: '변혁적 리더십',
    subCategory: '영감과 동기부여'
  },
  {
    id: 23,
    text: '미래에 대한 비전을 설득력있게 설명한다.',
    category: 'transformational',
    categoryLabel: '변혁적 리더십',
    subCategory: '영감과 동기부여'
  },
  {
    id: 24,
    text: '목표 달성에 대한 자신감을 피력한다.',
    category: 'transformational',
    categoryLabel: '변혁적 리더십',
    subCategory: '영감과 동기부여'
  },

  // 25~28번: 지적 자극
  {
    id: 25,
    text: '기본 전제나 방향이 부적합하지 않는지 계속 검토한다.',
    category: 'transformational',
    categoryLabel: '변혁적 리더십',
    subCategory: '지적 자극'
  },
  {
    id: 26,
    text: '문제해결에 있어 다각적으로 방안을 모색한다.',
    category: 'transformational',
    categoryLabel: '변혁적 리더십',
    subCategory: '지적 자극'
  },
  {
    id: 27,
    text: '다른 사람들에게도 여러 다른 시각으로 보도록 한다.',
    category: 'transformational',
    categoryLabel: '변혁적 리더십',
    subCategory: '지적 자극'
  },
  {
    id: 28,
    text: '과제 완수를 위해 새로운 방법을 제안한다.',
    category: 'transformational',
    categoryLabel: '변혁적 리더십',
    subCategory: '지적 자극'
  },

  // 29~32번: 개별적 배려/육성
  {
    id: 29,
    text: '부하의 개인적 발전을 위해서 가르치고 지도하는데 시간을 할애한다.',
    category: 'transformational',
    categoryLabel: '변혁적 리더십',
    subCategory: '개별적 배려'
  },
  {
    id: 30,
    text: '부하들을 집단의 구성원으로 보다는 하나의 인격체로 대한다.',
    category: 'transformational',
    categoryLabel: '변혁적 리더십',
    subCategory: '개별적 배려'
  },
  {
    id: 31,
    text: '각 개인은 서로 욕구, 능력, 포부가 다르다고 생각한다.',
    category: 'transformational',
    categoryLabel: '변혁적 리더십',
    subCategory: '개별적 배려'
  },
  {
    id: 32,
    text: '다른 사람들이 자신의 강점을 개발하도록 도와준다.',
    category: 'transformational',
    categoryLabel: '변혁적 리더십',
    subCategory: '개별적 배려'
  }
];

export const SCALE_OPTIONS = [
  { value: 1, label: '매우 그렇지 않음', shortLabel: '1점' },
  { value: 2, label: '다소 그렇지 않음', shortLabel: '2점' },
  { value: 3, label: '보통', shortLabel: '3점' },
  { value: 4, label: '다소 그러함', shortLabel: '4점' },
  { value: 5, label: '매우 그러함', shortLabel: '5점' }
] as const;
