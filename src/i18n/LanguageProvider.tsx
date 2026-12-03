import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { TextStyle } from 'react-native';

import { STRINGS, type Bi, type Lang, type StringKey } from './strings';
import { urduText } from '../theme/theme';

const STORAGE_KEY = 'uwh.language.v1';

type Vars = Record<string, string | number>;

type LanguageContextValue = {
  /** 현재 UI 언어 */
  lang: Lang;
  /** 우르두어 모드이면 true (레이아웃을 오른쪽→왼쪽으로 뒤집는 데 사용) */
  isRTL: boolean;
  ready: boolean;
  setLang: (next: Lang) => void;
  toggleLang: () => void;
  /** UI 라벨 번역 */
  t: (key: StringKey, vars?: Vars) => string;
  /** 두 언어 값을 현재 언어로 선택 */
  bi: (value: Bi) => string;
  /** 두 언어 값을 특정 언어로 선택 (원문 병기용) */
  pick: (value: Bi, lang: Lang) => string;
  /** 현재 언어에 맞는 텍스트 정렬 스타일 */
  textStyle: TextStyle;
  /** 값이 우르두어일 때 쓰는 스타일 */
  urduStyle: TextStyle;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

function interpolate(template: string, vars?: Vars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = vars[key];
    return value === undefined ? match : String(value);
  });
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('ur');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (!mounted) return;
        if (saved === 'ur' || saved === 'ko') setLangState(saved);
      })
      .catch(() => {
        // 저장된 언어가 없거나 읽기 실패 → 우르두어 기본값 유지
      })
      .finally(() => {
        if (mounted) setReady(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {
      // 저장 실패는 무시 (앱 동작에는 영향 없음)
    });
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next: Lang = prev === 'ur' ? 'ko' : 'ur';
      AsyncStorage.setItem(STORAGE_KEY, next).catch(() => undefined);
      return next;
    });
  }, []);

  const value = useMemo<LanguageContextValue>(() => {
    const isRTL = lang === 'ur';
    const textStyle: TextStyle = isRTL ? urduText : { textAlign: 'left' as const };

    return {
      lang,
      isRTL,
      ready,
      setLang,
      toggleLang,
      t: (key, vars) => interpolate(STRINGS[key][lang], vars),
      bi: (v) => v[lang],
      pick: (v, target) => v[target],
      textStyle,
      urduStyle: urduText,
    };
  }, [lang, ready, setLang, toggleLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside <LanguageProvider>');
  }
  return ctx;
}
