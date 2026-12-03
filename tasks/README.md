# Tasks — 작업 목록과 진행 상태

> 작업의 단일 출처. 세부 내용(구현 기능, 완성 조건)은 각 `task#.md`에 있고, 이 표는 진행 상태만 관리한다.
> 상태: `[ ]` 대기 · `[~]` 진행중 · `[x]` 완료
> 한 번에 하나의 task만 진행하고, 완료하면 이 표와 해당 task 파일의 체크박스를 갱신한다.

| 상태 | Task | 내용 | PRD FR | 선행 |
|---|---|---|---|---|
| [x] | [task1](task1.md) | 프로젝트 초기화와 게임 골격 | - | - |
| [x] | [task2](task2.md) | 입력과 막대 | FR-1~3 | task1 |
| [x] | [task3](task3.md) | 공과 물리 (벽, 막대) | FR-4~6 | task2 |
| [x] | [task4](task4.md) | 블록과 점수 | FR-5, 7~11 | task3 |
| [x] | [task5](task5.md) | LIFE, 스테이지 진행, 난이도 | FR-17~21 | task4 |
| [x] | [task6](task6.md) | 화면 구성 (title, 게임 HUD, GAME OVER) | FR-18, 22, 23 | task5 |
| [x] | [task7](task7.md) | Pause와 탭 비활성 처리 | FR-24, 25, 30 | task6 |
| [x] | [task8](task8.md) | 아이템 드롭, 낙하, 습득 | - | task6 |
| [x] | [task9](task9.md) | 아이템 효과 | - | task8 |
| [x] | [task10](task10.md) | 사운드 엔진과 효과음 | - | task9 |
| [x] | [task11](task11.md) | BGM과 음소거, 볼륨 UI | - | task10 |
| [ ] | [task12](task12.md) | Title 연출, 최종 검증 | FR-1~11 회귀 | task1~11 |
| [x] | [task13](task13.md) | 테마 기반 (픽셀 렌더링, 팔레트, 스프라이트, 픽셀 글꼴) | PRD 화면 구성(테마) | task11 |
| [x] | [task14](task14.md) | 오브젝트와 연출 (주인공, 공, 블록, 아이템, 이펙트, 화면 전환) | PRD 화면 구성(테마) | task13 |
| [x] | [task15](task15.md) | 스테이지 테마와 칩튠 사운드 | PRD 화면 구성(테마) | task14 |
| [x] | [task16](task16.md) | 캐릭터(마리오풍 오리지널)·빨간 버섯 공·스테이지별 배경 업그레이드 | PRD 화면 구성(테마) | task15 |

이 표에 없는 작업은 먼저 추가하고 승인받는다.
