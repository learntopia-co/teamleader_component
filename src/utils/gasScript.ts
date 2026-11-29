/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const GOOGLE_APPS_SCRIPT_CODE = `/**
 * LEARNTOPIA - 리더십 역량 검사 (거래적&변혁적 리더십) Google Sheets DB 연동 스크립트
 * 
 * [설치 및 배포 가이드]
 * 1. 구글 스프레드시트에서 [확장 프로그램] > [Apps Script] 클릭
 * 2. 기존 코드를 모두 지우고 본 코드를 붙여넣기 후 저장 (Ctrl+S)
 * 3. 오른쪽 상단 [배포] > [새 배포] 클릭
 * 4. 유형 선택: [웹 앱]
 *    - 설명: 리더십 검사 DB API
 *    - 다음 사용자 권한으로 실행: 나 (내 계정)
 *    - 액세스 권한이 있는 사용자: 모든 사용자 (Anyone)  <-- 중요!
 * 5. [배포] 클릭 후 승인 절차 진행 (고급 > 안전하지 않은 페이지로 이동 허용)
 * 6. 생성된 '웹 앱 URL (https://script.google.com/macros/s/.../exec)'을 복사하여
 *    본 웹앱의 [관리자 페이지 > Google Sheets 연동 설정]에 등록하세요.
 */

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);
  
  try {
    var sheet = getOrCreateSheet();
    var data = JSON.parse(e.postData.contents);

    // Google 스프레드시트는 영구 보존 아카이브로서 데이터 삭제/초기화 대상이 아닙니다.
    // 강사 관리자 화면의 '응답자 현황 초기화'는 관리자 화면의 통계만 초기화하며,
    // 스프레드시트의 원본 기록은 항상 안전하게 보존됩니다.
    
    // 빈 요청이나 불완전한 호출 방지
    if (!data.name && !data.department && !data.primaryType && !data.transactionalTotal && !data.transformationalTotal) {
      return ContentService
        .createTextOutput(JSON.stringify({ status: "skipped", message: "빈 데이터는 기록되지 않습니다." }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // Header check
    if (sheet.getLastRow() === 0) {
      setupHeaders(sheet);
    }
    
    // 응답자 일련번호 계산 (헤더 1행을 제외한 실제 누적 데이터 행 기준)
    var currentCount = Math.max(0, sheet.getLastRow() - 1);
    var alias = data.respondentAlias;
    if (!alias || alias === "테스트응답자") {
      alias = "응답자" + (currentCount + 1);
    }

    var rowData = [
      new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" }),
      alias,
      data.name || alias,
      data.department || "-",
      data.primaryType || "-",
      data.transactionalTotal || 0,
      data.transformationalTotal || 0,
      data.transactionalPart1 || 0,
      data.transactionalPart2 || 0,
      data.idealizedInfluence || 0,
      data.inspirationalMotivation || 0,
      data.intellectualStimulation || 0,
      data.individualizedConsideration || 0
    ];
    
    // 1~32번 문항 응답 추가
    if (data.answers) {
      for (var i = 1; i <= 32; i++) {
        rowData.push(data.answers[i] || 0);
      }
    }
    
    sheet.appendRow(rowData);
    
    return ContentService
      .createTextOutput(JSON.stringify({ status: "success", message: "정상적으로 스프레드시트에 기록되었습니다.", row: sheet.getLastRow() }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  try {
    var sheet = getOrCreateSheet();
    var rows = sheet.getDataRange().getValues();
    
    if (rows.length <= 1) {
      return ContentService
        .createTextOutput(JSON.stringify({ status: "success", count: 0, records: [] }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    var headers = rows[0];
    var records = [];
    
    for (var i = 1; i < rows.length; i++) {
      var row = rows[i];
      var item = {
        rowIndex: i,
        createdAt: row[0],
        respondentAlias: row[1],
        name: row[2],
        department: row[3],
        primaryType: row[4],
        transactionalTotal: Number(row[5]) || 0,
        transformationalTotal: Number(row[6]) || 0,
        transactionalPart1: Number(row[7]) || 0,
        transactionalPart2: Number(row[8]) || 0,
        idealizedInfluence: Number(row[9]) || 0,
        inspirationalMotivation: Number(row[10]) || 0,
        intellectualStimulation: Number(row[11]) || 0,
        individualizedConsideration: Number(row[12]) || 0
      };
      records.push(item);
    }
    
    return ContentService
      .createTextOutput(JSON.stringify({ status: "success", count: records.length, records: records }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function getOrCreateSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("리더십검사응답");
  if (!sheet) {
    sheet = ss.insertSheet("리더십검사응답");
    setupHeaders(sheet);
  }
  return sheet;
}

function setupHeaders(sheet) {
  var headers = [
    "응답일시", "응답자번호", "성함", "부서", "주요유형",
    "거래적리더십총점", "변혁적리더십총점", "조건적보상/적극적예외관리(1~8)", "소극적예외관리/방임(9~16)",
    "이상적영향력(17~20)", "영감과동기부여(21~24)", "지적자극(25~28)", "개별적배려(29~32)"
  ];
  for (var i = 1; i <= 32; i++) {
    headers.push("문항" + i);
  }
  sheet.appendRow(headers);
  sheet.getRange(1, 1, 1, headers.length).setBackground("#1E3A8A").setFontColor("#FFFFFF").setFontWeight("bold");
  sheet.setFrozenRows(1);
}
`;
