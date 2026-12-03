# BLOCK BREAKER — 프로젝트 규칙 (CLAUDE.md)

> 이 문서는 AI/개발자가 작업 전에 반드시 읽는 **프로젝트 규칙서**다.
> 무엇을 만들지는 `specs/Spec.md`, 어떻게 만들지는 `plans/Plan.md`, 무엇부터 할지는 `tasks/`가 정한다.

## 1. 프로젝트 개요
- 이름: BLOCK BREAKER
- 종류: 벽돌깨기 게임 (웹 브라우저, 데스크톱)
- 한 줄 설명: 막대로 공을 튕겨 상단 블록을 모두 깨고 스테이지를 올려가는 아케이드 게임

## 2. SDD 워크플로우 (Spec-Driven Development)
1. **Spec** 작성/수정 → 사용자 승인
2. **Plan** 작성/수정 → 사용자 승인
3. **Tasks** 분해 → 작업 단위로 구현
4. 구현 중 명세와 어긋나면 코드보다 **문서를 먼저 수정**한다.

## 3. 문서 우선순위 (충돌 시)
`CLAUDE.md` > `specs/Spec.md` > `plans/Plan.md` > `tasks/` > 코드 (`docs/PRD.md`는 원본 요구사항으로, Spec과 충돌하면 Spec이 우선)

## 4. 작업 규칙
- 시킨 일 외에는 스스로 추가 작업을 하지 않는다. (범위 확장 금지)
- 이해가 안 되거나 문서끼리 충돌하는 것은 임의로 정하지 말고 반드시 물어본다.
- Spec의 "(추천값)" 항목과 Plan의 "(추천)" 항목은 사용자가 승인해 확정이다. 바꾸려면 문서를 먼저 수정한다.
- `tasks/`에 없는 작업은 먼저 `tasks/README.md`에 추가하고 승인받는다.
- 한 번에 하나의 Task만 진행하고, 완료 시 체크박스를 갱신한다.
- 결정 사항은 `decisions/`에 기록한다.

## 5. 기술 스택
- 언어/프레임워크: TypeScript, React, Vite
- 렌더링: 웹 브라우저 (논리 해상도 1280x720, 16:9 스케일링)
- 사운드: Web Audio API 합성 (효과음·BGM)
- 저장: 브라우저 저장소 (최고 점수)
- 테스트: Vitest
- 실행 명령 (task1에서 세팅 후 확정): `npm run dev`, `npm run build`, `npm test`

## 6. 코딩 컨벤션
- 컴포넌트 파일은 PascalCase, 그 외 파일은 camelCase
- 주석은 한국어
- 밸런스 수치(확률, 속도, 비율, 지속시간)는 `src/config.ts`에만 둔다

## 7. 참고 문서
- 게임 규칙 명세: `specs/Spec.md`
- 설계: `plans/Plan.md`, 작업 목록: `tasks/README.md`, 결정 기록: `decisions/`
- 원본 요구사항: `docs/PRD.md`
- 폴더 지도: `README.md`
