import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

/**
 * AdMob 배너 자리 — Expo 앱 전용
 *
 * 지금 상태
 *  · .env 의 EXPO_PUBLIC_ADMOB_BANNER_ID 가 비어 있으면 null 을 돌려주므로
 *    화면에 아무것도 그려지지 않습니다(빈 여백도 생기지 않음).
 *  · 광고 SDK 는 아직 설치하지 않았습니다. 설치 전에는 ID 만 넣어도 빈 공간을
 *    만들지 않도록 ADMOB_SDK_LINKED = false 에서 멈춥니다.
 *
 * 연동 순서 (ID 를 받은 뒤)
 *  1) npx expo install react-native-google-mobile-ads
 *  2) app.json 의 plugins 에 추가
 *       ["react-native-google-mobile-ads", { "androidAppId": "ca-app-pub-...~..." }]
 *     (iOS 를 낼 때는 iosAppId 도 함께)
 *  3) 이 파일 위쪽에서
 *       import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
 *     주석을 풀고, ADMOB_SDK_LINKED 를 true 로 바꿉니다.
 *  4) 아래 return 안의 주석 처리된 <BannerAd ... /> 를 살립니다.
 *  5) .env 에 EXPO_PUBLIC_ADMOB_BANNER_ID=ca-app-pub-.../... 를 넣고 다시 빌드합니다.
 *
 * ⚠️ 정책
 *  · 광고는 긴급연락처(119·1350) 화면이나 전화 버튼 옆에 두지 마세요.
 *  · 만 14세 미만 대상 앱이 아니어도, 아동 대상으로 설정하면 맞춤 광고가 제한됩니다.
 *  · 배너는 스크롤 콘텐츠 맨 아래처럼 콘텐츠를 가리지 않는 자리에만 둡니다.
 */

/** SDK 연동 전에는 false. 연동 후 true 로 바꾸세요. */
const ADMOB_SDK_LINKED: boolean = false;

/** 배너 크기(react-native-google-mobile-ads 의 BannerAdSize 값) */
export const AD_BANNER_SIZE = 'ANCHORED_ADAPTIVE_BANNER' as const;

export type AdBannerSlotProps = {
  style?: StyleProp<ViewStyle>;
};

/** 광고 단위 ID (.env 의 EXPO_PUBLIC_ADMOB_BANNER_ID) */
export function getAdMobBannerUnitId(): string | null {
  const id = (process.env.EXPO_PUBLIC_ADMOB_BANNER_ID ?? '').trim();
  return id.length > 0 ? id : null;
}

/** AdMob 배너 슬롯. 광고 ID·SDK 가 준비되지 않으면 아무것도 렌더링하지 않습니다. */
export function AdBannerSlot({ style }: AdBannerSlotProps) {
  const bannerUnitId = getAdMobBannerUnitId();
  if (!bannerUnitId) return null;
  if (!ADMOB_SDK_LINKED) return null;

  return (
    <View style={[styles.slot, style]} accessibilityLabel="광고">
      {/* <BannerAd unitId={bannerUnitId} size={BannerAdSize[AD_BANNER_SIZE]} /> */}
    </View>
  );
}

const styles = StyleSheet.create({
  slot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
