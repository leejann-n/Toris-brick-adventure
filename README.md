# BLOCK BREAKER

SDD(Spec-Driven Development) 방식으로 만드는 벽돌깨기 게임. 현재 단계: **Spec/Plan/Tasks 초안(DRAFT) 작성 완료, 구현 전.**

## 폴더 / 파일 역할

```
block-breaker/
├─ CLAUDE.md          프로젝트 규칙서. AI·개발자가 가장 먼저 읽는 작업 규칙, 문서 우선순위, 컨벤션
├─ README.md          (이 문서) 폴더 지도와 역할 설명
├─ specs/
│  └─ Spec.md         핵심 명세. "무엇을, 왜" 만드는가 (규칙, 요구사항, 인수 기준)
├─ plans/
│  └─ Plan.md         설계/기획. "어떻게" 만드는가 (기술 스택, 아키텍처, 마일스톤)
├─ docs/
│  ├─ PRD.md          원본 요구사항(제품 요구사항 문서). Spec과 충돌하면 Spec이 우선
│  └─ tasks/          세부 작업. README.md는 진행 상태 목록, task1~12.md는 task별 구현 기능·완성 조건
├─ decisions/         의사결정 기록(ADR). 0001~0003 작성됨. 중요한 선택과 그 이유를 남김
├─ src/               소스 코드 (Plan 승인 후 작성)
├─ tests/             테스트 코드
└─ assets/            이미지, 사운드 등 리소스
```

## 진행 순서
`Spec.md` 작성 → `Plan.md` 작성 → `tasks/` 분해 → task 단위로 `src/` 구현
