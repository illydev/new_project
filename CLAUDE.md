# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

"오늘 뭐 먹지?" 랜덤 식단 룰렛. canvas 원형 룰렛을 돌려 메뉴를 랜덤으로 정해주는 단일 파일 정적 웹앱이다. 프레임워크·번들러·외부 의존성이 없다.

## 명령어

```bash
npm run lint    # index.html 정적 검사 (DOCTYPE/charset, <script> 짝, debugger, 줄끝 공백)
npm run build   # no-op (정적 사이트라 빌드 단계 없음)
npm test        # 핵심 엘리먼트/함수 존재 여부 스모크 테스트
open index.html # 브라우저에서 앱 실행
```

테스트는 단일 스모크 테스트라 개별 실행 단위가 없다. `scripts/test.mjs`의 `checks` 배열에 항목을 추가해 확장한다.

## 아키텍처

- **`index.html`** — 앱 전체. HTML·CSS·JS가 한 파일에 인라인되어 있고, JS는 하나의 IIFE로 감싸져 있다. 핵심 구조:
  - 상태: `menus`(배열), `rotation`(현재 각도), `spinning`(회전 중 플래그)
  - `drawWheel()` — canvas 내부 해상도 640px(`SIZE`)에 메뉴 수만큼 균등 분할해 그림. 메뉴가 많아지면 폰트 자동 축소.
  - `spin()` — `requestAnimationFrame` + ease-out cubic으로 감속. 회전 중이거나 메뉴 2개 미만이면 무시.
  - `announceWinner()` — 정지 후 12시 포인터(`-π/2`)가 가리키는 조각을 역산. canvas 0도는 3시 방향이라는 좌표계 보정이 들어가므로 회전/당첨 로직 수정 시 이 각도 계산을 반드시 같이 검토할 것.
  - 저장: localStorage 키 `meal-roulette:menus`. 메뉴 변경 시마다 `saveMenus()` 호출.
  - `escapeHtml()` — 메뉴명을 결과 영역에 넣을 때 XSS 방지용. 사용자 입력을 DOM에 넣는 경로에서 항상 사용.

- **`scripts/`** — 의존성 없는(zero-dependency) lint/test. `npm install` 없이 node만으로 동작하도록 유지한다. 새 검사를 추가할 때도 외부 패키지를 끌어들이지 말 것.

## Claude Code 도구 (`.claude/`)

- **`.claude/skills/code-review/`** — git diff를 정확성/보안/품질로 검토하는 스킬. 심각도 3단계(🔴/🟡/🔵)와 `file:line` 인용 형식이 고정되어 있다.
- **`.claude/agents/code-reviewer.md`** — 위 스킬을 호출하는 읽기 전용 리뷰 서브에이전트.
- **`.claude/hooks/pre-commit-checks.sh`** + **`.claude/settings.json`** — `PreToolUse`(Bash) 훅. Bash 명령이 `git commit`일 때 `lint → build → test`를 돌리고, 실패하면 **exit 2로 커밋을 차단**한다. 이 훅은 세션 시작 시 로드되므로, `settings.json`을 수정하면 새 세션에서 적용된다.

## 주의사항

- 이 레포는 UTF-8이다. EUC-KR 편집 규칙(전역 룰)은 적용하지 않는다.
- 커밋 전 검사를 우회하지 말 것 (`--no-verify` 금지). 훅이 막으면 원인을 고친 뒤 다시 커밋한다.
