/**
 * 📺 보상형 광고 자리 (2026-12 추가)
 *
 * 지금 저장소에는 `react-native-google-mobile-ads` 가 설치되어 있지 않습니다.
 * 그래서 이 파일은 "연동 자리"만 준비해 두고, 실제 광고가 없을 때는
 * 화면이 체험(simulation) 화면을 보여 준 뒤 +1회를 지급합니다.
 *
 * 실제 광고를 붙이는 순서
 *  1) `npx expo install react-native-google-mobile-ads`
 *  2) app.json 의 plugins 에
 *     ["react-native-google-mobile-ads", { "androidAppId": "ca-app-pub-...~...", "iosAppId": "ca-app-pub-...~..." }]
 *  3) .env 에 EXPO_PUBLIC_ADMOB_REWARDED_ID=ca-app-pub-.../... (보상형 광고 단위 ID)
 *  4) 아래 showRewardedAd() 안의 주석 위치에
 *     RewardedAd.createForAdRequest(REWARDED_AD_UNIT_ID) 로 만든 광고를 load/show 하고,
 *     'EARNED_REWARD' 이벤트에서 'rewarded' 를 돌려주면 됩니다.
 *
 * ⚠️ 광고를 붙이기 전에는 사용자에게 "체험 화면"이라고 반드시 알립니다.
 */

export const REWARDED_AD_UNIT_ID = process.env.EXPO_PUBLIC_ADMOB_REWARDED_ID ?? '';

export type RewardedAdResult = 'rewarded' | 'unavailable' | 'dismissed';

/** 광고 모듈이 실제로 로드되었는지 (지금은 항상 false) */
export function rewardedAdReady(): boolean {
  return false;
}

export async function showRewardedAd(): Promise<RewardedAdResult> {
  if (!REWARDED_AD_UNIT_ID) return 'unavailable';
  // TODO(AdMob): 여기에서 보상형 광고를 로드·표시하고 결과를 돌려줍니다.
  return 'unavailable';
}
