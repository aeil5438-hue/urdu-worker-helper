import type { HubTab } from '../data/stages';

/** 홈의 바로가기 → 다른 탭의 상세 화면을 열어 달라는 요청 */
export type OpenRequest = { tab: HubTab; key: string; token: number } | null;
