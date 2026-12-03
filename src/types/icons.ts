import { Ionicons } from '@expo/vector-icons';

/** Ionicons 에 실제로 존재하는 아이콘 이름만 허용 */
export type IconName = keyof typeof Ionicons.glyphMap;
