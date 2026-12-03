/** 공통 디자인 토큰 (색·간격·타이포) */

export const colors = {
  primary: '#0F766E',
  primaryDark: '#0B5A54',
  primarySoft: '#E6F4F1',
  accent: '#F59E0B',
  accentSoft: '#FEF3C7',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  info: '#1D4ED8',
  infoSoft: '#E0E7FF',
  text: '#111827',
  textMuted: '#4B5563',
  textFaint: '#6B7280',
  border: '#E5E7EB',
  background: '#F8FAF9',
  surface: '#FFFFFF',
  bubbleUser: '#0F766E',
  bubbleBot: '#FFFFFF',
  overlay: 'rgba(17, 24, 39, 0.35)',
  white: '#FFFFFF',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

export const shadow = {
  card: {
    shadowColor: '#0B1F1C',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  floating: {
    shadowColor: '#0B1F1C',
    shadowOpacity: 0.16,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
} as const;

/** 우르두어 본문용 텍스트 스타일 (Android 는 bidi 를 자동 처리합니다) */
export const urduText = {
  textAlign: 'right' as const,
  writingDirection: 'rtl' as const,
};

export const uiFontSize = {
  caption: 12,
  small: 13,
  body: 15,
  title: 17,
  heading: 22,
};
