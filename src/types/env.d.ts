declare var process: {
  env: {
    NODE_ENV?: string;
    EXPO_PUBLIC_AI_PROXY_URL?: string;
    EXPO_PUBLIC_AI_PROVIDER?: string;
    EXPO_PUBLIC_GEMINI_API_KEY?: string;
    EXPO_PUBLIC_GEMINI_MODEL?: string;
    EXPO_PUBLIC_OPENAI_API_KEY?: string;
    EXPO_PUBLIC_OPENAI_MODEL?: string;
    EXPO_PUBLIC_KAKAO_REST_API_KEY?: string;
    EXPO_PUBLIC_GOOGLE_PLACES_API_KEY?: string;
    EXPO_PUBLIC_ADMOB_BANNER_ID?: string;
    EXPO_PUBLIC_ANALYTICS_URL?: string;
    [key: string]: string | undefined;
  };
};
