// 정적 HTML 앱을 위한 의존성 없는(zero-dependency) lint.
// 포매터/린터가 보통 잡아주는 명백한 실수를, npm install 없이(레포를 설치 불필요 상태로 유지) 잡아낸다.
import { readFileSync } from "node:fs";

const FILE = "index.html";
const errors = [];
const warnings = [];

let html;
try {
  html = readFileSync(FILE, "utf8");
} catch {
  console.error(`✗ lint: ${FILE} 를 읽을 수 없습니다.`);
  process.exit(1);
}

// 문서 기본 요건
if (!/^<!DOCTYPE html>/i.test(html.trim())) {
  errors.push("문서가 <!DOCTYPE html> 로 시작하지 않습니다.");
}
if (!/<meta\s+charset=/i.test(html)) {
  errors.push("<meta charset> 선언이 없습니다.");
}

// <script> 태그 짝 맞추기
const open = (html.match(/<script\b/gi) || []).length;
const close = (html.match(/<\/script>/gi) || []).length;
if (open !== close) {
  errors.push(`<script> ${open}개 / </script> ${close}개 — 짝이 맞지 않습니다.`);
}

// 남겨진 디버그 구문
html.split("\n").forEach((line, i) => {
  if (/\bconsole\.(log|debug)\s*\(/.test(line)) {
    warnings.push(`${i + 1}행: console.${RegExp.$1} 디버그 출력이 남아 있습니다.`);
  }
  if (/\bdebugger\b/.test(line)) {
    errors.push(`${i + 1}행: debugger 문이 남아 있습니다.`);
  }
});

// 줄 끝 공백
html.split("\n").forEach((line, i) => {
  if (/[ \t]+$/.test(line)) {
    warnings.push(`${i + 1}행: 줄 끝 공백이 있습니다.`);
  }
});

for (const w of warnings) console.warn(`⚠ lint: ${w}`);
for (const e of errors) console.error(`✗ lint: ${e}`);

if (errors.length) {
  console.error(`\nlint 실패: 오류 ${errors.length}개`);
  process.exit(1);
}
console.log(`✓ lint 통과${warnings.length ? ` (경고 ${warnings.length}개)` : ""}`);
