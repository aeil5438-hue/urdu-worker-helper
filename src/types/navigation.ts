import type { AppTab } from '../data/stages';

/** 홈의 카드·검색 결과 → 다른 탭(또는 홈 안)의 상세 화면을 열어 달라는 요청 */
export type OpenRequest = { tab: AppTab; key: string; token: number } | null;
