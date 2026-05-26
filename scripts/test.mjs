// 의존성 없는(zero-dependency) 스모크 테스트: 앱의 핵심 구성요소가 존재하는지 확인한다.
// 브라우저 테스트를 대체하진 않지만, 커밋 전에 핵심 엘리먼트/연결이 실수로 삭제된 경우를 잡아낸다.
import { readFileSync } from "node:fs";

const html = readFileSync("index.html", "utf8");

const checks = [
  ['canvas 룰렛 엘리먼트', /id="wheel"/],
  ['돌리기 버튼', /id="spinBtn"/],
  ['메뉴 입력창', /id="menuInput"/],
  ['메뉴 리스트', /id="menuList"/],
  ['결과 표시 영역', /id="result"/],
  ['localStorage 저장 키', /meal-roulette:menus/],
  ['기본 메뉴 정의', /DEFAULT_MENUS/],
  ['회전 함수', /function spin\s*\(/],
  ['당첨 판정 함수', /function announceWinner\s*\(/],
  ['HTML 이스케이프(XSS 방지)', /function escapeHtml\s*\(/],
];

let failed = 0;
for (const [name, re] of checks) {
  if (re.test(html)) {
    console.log(`✓ ${name}`);
  } else {
    console.error(`✗ ${name} — 누락됨`);
    failed++;
  }
}

if (failed) {
  console.error(`\ntest 실패: ${failed}/${checks.length}개 누락`);
  process.exit(1);
}
console.log(`\n✓ test 통과: ${checks.length}/${checks.length}`);
