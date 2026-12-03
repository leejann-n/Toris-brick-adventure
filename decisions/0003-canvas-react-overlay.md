# 0003. 게임 영역은 Canvas 2D, UI는 React 오버레이로 구성한다
- 상태: 승인
- 배경: 기술 스택은 TypeScript, React, Vite로 확정이다. 공 6개, 블록 96개, 낙하 아이템을 매 프레임 그려야 한다.
- 결정: 게임 영역은 Canvas 2D로 그리고, Title·HUD·Pause·Game Over는 React 컴포넌트로 만든다. 게임 월드는 React 밖의 순수 객체로 관리한다.
- 결과: 렌더링 성능이 좋고 게임 로직을 단위 테스트하기 쉽다. 대신 Canvas와 React 사이에서 상태를 동기화하는 코드가 필요하다.
