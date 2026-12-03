// 밸런스·크기 상수를 모으는 파일. 확률, 속도, 비율, 지속시간 등은 여기에만 둔다.

/** 논리 해상도 (16:9). 실제 표시 크기는 창 크기에 맞춰 스케일된다. */
export const LOGICAL_WIDTH = 1280
export const LOGICAL_HEIGHT = 720

/** 게임 루프: 고정 갱신 간격(초)과 한 프레임에서 따라잡을 최대 시간(초) */
export const UPDATE_STEP_SEC = 1 / 120
export const MAX_FRAME_SEC = 0.25

/** 픽셀 렌더링: 모든 도트는 같은 크기(4배)로 확대한다. 내부 버퍼는 320x180, 화면(논리 해상도)은 그 4배 */
export const PIXEL_SCALE = 4
export const PIXEL_BUFFER_WIDTH = LOGICAL_WIDTH / PIXEL_SCALE
export const PIXEL_BUFFER_HEIGHT = LOGICAL_HEIGHT / PIXEL_SCALE

/** 막대(패들): 중심 x 기준. PADDLE_Y는 막대 윗면 y */
export const PADDLE_WIDTH = 140
export const PADDLE_HEIGHT = 16
export const PADDLE_Y = LOGICAL_HEIGHT - 50
export const PADDLE_SPEED = 900 // px/s (키보드)

/** 공 */
export const BALL_RADIUS = 14 // 지름 28px = 7도트 (빨간 버섯 7x7)
export const BALL_SPEED = 520 // px/s (기본 속도, 스테이지 1)
export const LAUNCH_ANGLE_DEG = 45 // 발사 각도 (수평 기준)
export const MIN_BOUNCE_ANGLE_DEG = 15 // 반사 후 수평 기준 최소 각도
export const PADDLE_MAX_BOUNCE_ANGLE_DEG = 60 // 막대 가장자리 반사각 (수직 기준)
export const BALL_MAX_STEP = BALL_RADIUS / 2 // 충돌 검사 한 번에 이동하는 최대 거리 (터널링 방지)

/** 블록 그리드 */
export const GRID_COLS = 12
export const GRID_ROWS = 8
export const BLOCK_WIDTH = 96
export const BLOCK_HEIGHT = 32
export const GRID_ORIGIN_X = (LOGICAL_WIDTH - GRID_COLS * BLOCK_WIDTH) / 2
export const GRID_ORIGIN_Y = 100 // HUD 자리를 위해 위쪽을 비워 둔다
/** 스테이지에 채우는 칸 비율 범위 (전체 96칸 대비) */
export const STAGE_FILL_MIN_RATIO = 0.4
export const STAGE_FILL_MAX_RATIO = 0.7
/** 일반 블록 색상 (여러 색을 랜덤으로 사용) */
export const BLOCK_COLORS = ['#ff5d73', '#ff9f43', '#ffd93d', '#6bd66b', '#4dc3ff', '#9b7bff', '#ff7bd0']

/** 난이도: 스테이지 1은 기본값(메탈·강화 없음), 스테이지가 오를 때마다 증가하고 상한을 넘지 않는다. */
export const BALL_SPEED_STAGE_STEP = 0.05 // 스테이지마다 공 기본 속도 +5%
export const BALL_SPEED_MAX_MULTIPLIER = 2 // 최대 2배
export const METAL_RATIO_STEP = 0.03 // 스테이지마다 +3%p (배치된 블록 수 기준)
export const METAL_RATIO_MAX = 0.1
export const REINFORCED_RATIO_STEP = 0.03
export const REINFORCED_RATIO_MAX = 0.3

/** LIFE / 점수 */
export const INITIAL_LIFE = 3
export const BLOCK_SCORE = 100
export const SCORE_ITEM_MULTIPLIER = 2

/** 아이템 */
export const ITEM_DROP_CHANCE = 0.15
export const ITEM_FALL_SPEED = 180 // px/s, 낙하 최대 속도
export const ITEM_INITIAL_SPEED = 30 // px/s, 블록에서 떨어지기 시작할 때의 속도
export const ITEM_GRAVITY = 120 // px/s², 낙하 가속도
export const ITEM_RADIUS = 16
export const EFFECT_DURATION_SEC = 10
export const MAX_BALLS = 6

/** 사운드 */
export const MASTER_VOLUME = 0.5 // 마스터 GainNode 기본값 (0~1)
export const SFX_MIN_INTERVAL_SEC = 0.04 // 같은 효과음의 최소 재생 간격
export const BGM_VOLUME = 0.3 // BGM 상대 음량 (효과음 대비)
export const SFX_MAX_VOICES = 10 // 동시에 울리는 소리 수 상한
export const SPLIT_ANGLE_DEG = 20 // 공 분산 시 새 공이 원래 공에서 벌어지는 각도
export const SPEED_ITEM_MULTIPLIER = 2 // 공 속도 + (속도 -는 1/배수)
export const PADDLE_LONG_MULTIPLIER = 1.5 // 막대 길이 +
export const PADDLE_SHORT_MULTIPLIER = 0.6 // 막대 길이 -
