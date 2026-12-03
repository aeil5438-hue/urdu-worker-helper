import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Defs, Ellipse, LinearGradient, Path, Stop } from 'react-native-svg';

import { colors, radius, spacing } from '../theme/theme';

/**
 * 인트로 대기화면 (약 1.8초)
 *
 * · 에메랄드/밤하늘 배경 위로 반짝이는 별과 구름
 * · 마법 양탄자와 캐릭터가 왼쪽에서 오른쪽으로 곡선을 그리며 날아가
 * · 오른쪽의 한반도(대한민국) 실루엣에 도착하면 ✨ "뿅!" 반짝임
 * · 화면을 누르면 바로 건너뛰고, 끝나면 아무 터치도 가로막지 않습니다.
 *
 * 지도 실루엣은 public-domain Natural Earth 경계를 단순화한 좌표(120×150)이고,
 * 이동·반짝임은 react-native-svg 와 Animated 로 그립니다.
 */

/** 대한민국 외곽선 (Natural Earth 1:50m, 단순화 / 120×150 좌표) */
const KOREA_PATH =
  'M 28.3 33.0 L 29.1 28.6 L 40.0 16.9 L 64.4 16.1 L 67.8 14.5 L 73.1 6.0 L 79.4 20.3 L 97.8 49.2 ' +
  'L 101.4 66.3 L 99.6 88.3 L 101.0 89.8 L 103.9 88.4 L 100.0 106.1 L 94.7 116.2 L 88.7 118.8 ' +
  'L 76.6 118.8 L 74.2 121.5 L 74.9 126.2 L 65.9 124.2 L 64.4 121.3 L 56.1 123.5 L 54.1 125.6 ' +
  'L 56.8 129.0 L 56.1 131.0 L 54.0 132.0 L 51.2 127.2 L 48.1 127.7 L 50.0 134.0 L 46.0 139.2 ' +
  'L 42.1 136.6 L 44.0 129.9 L 35.0 140.0 L 31.4 137.7 L 25.6 144.0 L 24.3 138.2 L 18.7 132.5 ' +
  'L 19.7 131.0 L 25.4 131.7 L 24.1 129.8 L 27.2 127.7 L 22.8 127.7 L 19.4 117.1 L 24.6 106.0 ' +
  'L 27.7 103.8 L 24.5 101.3 L 30.4 97.4 L 31.3 94.1 L 28.6 92.5 L 29.8 89.6 L 25.8 84.7 ' +
  'L 24.5 67.8 L 21.9 69.2 L 16.6 67.9 L 16.1 65.3 L 17.5 62.1 L 24.5 57.8 L 32.1 59.6 ' +
  'L 34.4 63.6 L 37.1 59.9 L 34.3 58.8 L 31.1 51.8 L 32.3 48.5 L 28.7 43.7 L 26.4 35.0 Z';

/** 반짝임(4갈래 별) */
const SPARK_PATH =
  'M20 2 L23.6 15.2 L36 12 L26.4 20 L36 28 L23.6 24.8 L20 38 L16.4 24.8 L4 28 L13.6 20 L4 12 L16.4 15.2 Z';

const MAP_W = 128;
const MAP_H = 160;

type Props = {
  /** 인트로 길이(ms). 기본 1,800 */
  duration?: number;
  onFinish?: () => void;
};

export function SplashOverlay({ duration = 1800, onFinish }: Props) {
  const { width, height } = useWindowDimensions();
  const [visible, setVisible] = useState(true);
  const fly = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const twinkle = useRef(new Animated.Value(0)).current;
  const finished = useRef(false);

  const dismiss = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    Animated.timing(fade, {
      toValue: 0,
      duration: 380,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start(() => {
      setVisible(false);
      onFinish?.();
    });
  }, [fade, onFinish]);

  useEffect(() => {
    const flight = Animated.timing(fly, {
      toValue: 1,
      duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    flight.start();

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(twinkle, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(twinkle, { toValue: 0, duration: 900, useNativeDriver: true }),
      ]),
    );
    loop.start();

    const timer = setTimeout(dismiss, duration);

    return () => {
      clearTimeout(timer);
      flight.stop();
      loop.stop();
    };
  }, [dismiss, duration, fly, twinkle]);

  if (!visible) {
    return null;
  }

  const stageWidth = Math.min(width, 460);
  const carpetWidth = 96;

  // 양탄자: 왼쪽 아래 → 오른쪽 위로 곡선을 그리며 이동
  const translateX = fly.interpolate({
    inputRange: [0, 0.35, 0.7, 1],
    outputRange: [-carpetWidth - 10, stageWidth * 0.26, stageWidth * 0.52, stageWidth - carpetWidth - 62],
  });
  const translateY = fly.interpolate({
    inputRange: [0, 0.35, 0.7, 1],
    outputRange: [height * 0.3, height * 0.14, height * 0.02, -height * 0.015],
  });
  const rotate = fly.interpolate({
    inputRange: [0, 0.35, 0.7, 1],
    outputRange: ['-12deg', '-4deg', '4deg', '1deg'],
  });
  const sparkleIn = fly.interpolate({
    inputRange: [0, 0.72, 0.88, 1],
    outputRange: [0, 0, 1, 1],
  });
  const sparkleScale = fly.interpolate({
    inputRange: [0, 0.72, 0.88, 1],
    outputRange: [0.4, 0.4, 1.35, 1],
  });
  const trailOpacity = fly.interpolate({
    inputRange: [0, 0.15, 0.9, 1],
    outputRange: [0, 0.6, 0.35, 0],
  });

  return (
    <Animated.View style={[styles.overlay, { opacity: fade }]}>
      <Pressable
        onPress={dismiss}
        style={StyleSheet.absoluteFill}
        accessibilityRole="button"
        accessibilityLabel="인트로 건너뛰기"
      >
        {/* 하늘 (위: 에메랄드 → 아래: 밤하늘) */}
        <View style={styles.skyTop} />
        <View style={styles.skyBottom} />

        {/* 별 */}
        {Array.from({ length: 16 }).map((_, index) => {
          const left = ((index * 37) % 92) + 2;
          const top = ((index * 23) % 62) + 3;
          const size = index % 5 === 0 ? 4 : index % 3 === 0 ? 3 : 2;
          const opacity = twinkle.interpolate({
            inputRange: [0, 0.5, 1],
            outputRange: index % 2 === 0 ? [0.25, 1, 0.45] : [0.9, 0.3, 0.75],
          });
          return (
            <Animated.View
              key={`star-${index}`}
              style={[
                styles.star,
                { left: `${left}%`, top: `${top}%`, width: size, height: size, borderRadius: size, opacity },
              ]}
            />
          );
        })}

        {/* 구름 */}
        <View style={[styles.cloud, { top: '16%', left: '4%' }]} />
        <View style={[styles.cloud, styles.cloudSmall, { top: '29%', left: '56%' }]} />
        <View style={[styles.cloud, { top: '8%', left: '62%' }]} />

        {/* 오른쪽: 대한민국(한반도) 실루엣 */}
        <View style={[styles.mapWrap, { right: 16, top: height * 0.11 + 20 }]}>
          <View style={styles.mapGlow} />
          <Svg width={MAP_W} height={MAP_H} viewBox="0 0 120 150">
            <Defs>
              <LinearGradient id="koreaFill" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#A7F3D0" />
                <Stop offset="1" stopColor="#34D399" />
              </LinearGradient>
            </Defs>
            <Path
              d={KOREA_PATH}
              fill="url(#koreaFill)"
              stroke="#ECFDF5"
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
            <Ellipse cx={30} cy={144} rx={6.5} ry={3} fill="url(#koreaFill)" stroke="#ECFDF5" strokeWidth={1.2} />
          </Svg>

          {/* 도착 반짝임 + 뿅! */}
          <Animated.View style={[styles.sparkle, { opacity: sparkleIn, transform: [{ scale: sparkleScale }] }]}>
            <Svg width={40} height={40} viewBox="0 0 40 40">
              <Path d={SPARK_PATH} fill="#FDE68A" />
              <Ellipse cx={20} cy={20} rx={4} ry={4} fill="#FFF7ED" />
            </Svg>
            <Text style={styles.bbang}>뿅!</Text>
          </Animated.View>
        </View>

        {/* 마법 양탄자 + 캐릭터 */}
        <Animated.View style={[styles.carpetGroup, { transform: [{ translateX }, { translateY }, { rotate }] }]}>
          <Animated.View style={[styles.trail, { opacity: trailOpacity }]} />
          <View style={styles.rider}>
            <Text style={styles.riderEmoji}>🧞</Text>
          </View>
          <View style={styles.carpet}>
            <View style={styles.carpetStripe} />
            <View style={[styles.carpetStripe, styles.carpetStripeGold]} />
            <View style={styles.carpetEdge} />
          </View>
          <View style={styles.tassels}>
            <View style={styles.tassel} />
            <View style={styles.tassel} />
            <View style={styles.tassel} />
          </View>
        </Animated.View>

        {/* 가운데 문구 */}
        <View style={styles.tagline}>
          <Text style={styles.taglineUr}>کوریا میں کام، تنخواہ اور زندگی کی مکمل رہنمائی</Text>
          <Text style={styles.taglineKo}>한국 근무·급여·생활 완전 안내</Text>
        </View>

        {/* 하단 로고·제목 */}
        <View style={styles.brand}>
          <Image source={require('../../assets/icon.png')} style={styles.logo} />
          <Text style={styles.brandTitle}>Urdu Worker Helper</Text>
          <Text style={styles.brandSub}>우르두어 근무 도우미</Text>
          <Text style={styles.brandSkip}>건너뛰기 · چھوڑیں</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#02744E',
    zIndex: 999,
    elevation: 999,
  },
  skyTop: { ...StyleSheet.absoluteFillObject, backgroundColor: '#02744E' },
  skyBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '58%',
    backgroundColor: '#04543A',
    borderTopLeftRadius: 120,
    borderTopRightRadius: 120,
    opacity: 0.95,
  },
  star: { position: 'absolute', backgroundColor: '#FDE68A' },
  cloud: {
    position: 'absolute',
    width: 74,
    height: 18,
    borderRadius: 12,
    backgroundColor: 'rgba(167, 243, 208, 0.16)',
  },
  cloudSmall: { width: 48, height: 13, borderRadius: 9 },
  mapWrap: { position: 'absolute', width: MAP_W, height: MAP_H },
  mapGlow: {
    position: 'absolute',
    left: -14,
    top: -14,
    right: -14,
    bottom: -14,
    borderRadius: 100,
    backgroundColor: 'rgba(52, 211, 153, 0.12)',
  },
  sparkle: { position: 'absolute', left: '18%', top: '20%', alignItems: 'center' },
  bbang: {
    marginTop: -6,
    fontSize: 20,
    fontWeight: '900',
    color: '#FDE68A',
  },
  carpetGroup: {
    position: 'absolute',
    left: 0,
    top: '56%',
    width: 96,
    alignItems: 'center',
  },
  trail: {
    position: 'absolute',
    right: 78,
    top: 24,
    width: 50,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FDE68A',
  },
  rider: { marginBottom: -8 },
  riderEmoji: { fontSize: 28 },
  carpet: {
    width: 96,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#C0392B',
    borderWidth: 2,
    borderColor: '#F1C40F',
    overflow: 'hidden',
    justifyContent: 'center',
  },
  carpetStripe: {
    height: 4,
    backgroundColor: '#F1C40F',
    opacity: 0.75,
    marginVertical: 2,
  },
  carpetStripeGold: { backgroundColor: '#FDE68A', marginVertical: 0 },
  carpetEdge: {
    position: 'absolute',
    left: 8,
    right: 8,
    top: 8,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
  tassels: { flexDirection: 'row', gap: 6, marginTop: 1 },
  tassel: { width: 3, height: 6, borderRadius: 2, backgroundColor: '#F1C40F' },
  tagline: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    top: '58%',
    alignItems: 'center',
    gap: 3,
  },
  taglineUr: { fontSize: 14, fontWeight: '700', color: 'rgba(255,255,255,0.9)', textAlign: 'center' },
  taglineKo: { fontSize: 11.5, fontWeight: '600', color: 'rgba(167,243,208,0.9)', textAlign: 'center' },
  brand: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 46,
    alignItems: 'center',
    gap: 4,
  },
  logo: { width: 54, height: 54, borderRadius: 16, marginBottom: spacing.xs },
  brandTitle: { fontSize: 17, fontWeight: '900', color: colors.white, letterSpacing: 0.2 },
  brandSub: { fontSize: 12.5, fontWeight: '700', color: '#A7F3D0' },
  brandSkip: {
    marginTop: spacing.md,
    fontSize: 10.5,
    color: 'rgba(255,255,255,0.65)',
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
});
