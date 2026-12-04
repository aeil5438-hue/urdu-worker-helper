import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { BackButton } from '../../components/BackButton';
import { CallButton } from '../../components/CallButton';
import { Header } from '../../components/Header';
import { EMERGENCY_GROUPS } from '../../data/emergency';
import { useLanguage } from '../../i18n/LanguageProvider';
import { colors, radius, spacing, urduText } from '../../theme/theme';

type Props = { onBack: () => void };

/** ☎️ 전체 긴급연락처 — 119·112·1350을 포함한 모든 번호 */
export function EmergencyContactsScreen({ onBack }: Props) {
  const { t, bi, isRTL } = useLanguage();
  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  return (
    <View style={styles.screen}>
      <Header
        title={t('contactsTitle')}
        subtitle={t('appName')}
        right={<BackButton onPress={onBack} label={t('back')} />}
      />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={[styles.banner, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <Ionicons name="alert-circle" size={18} color={colors.danger} />
          <Text style={[styles.bannerText, { textAlign }, textDir]}>{t('emergencyIntro')}</Text>
        </View>

        {EMERGENCY_GROUPS.map((group) => (
          <View key={group.id} style={styles.group}>
            <Text style={[styles.groupTitle, { textAlign }, textDir]}>{bi(group.title)}</Text>
            {group.contacts.map((contact) => (
              <CallButton key={contact.id} contact={contact} />
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  banner: {
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  bannerText: { flex: 1, fontSize: 12.5, lineHeight: 19, color: '#7F1D1D', fontWeight: '600' },
  group: { marginBottom: spacing.xs },
  groupTitle: { fontSize: 14, fontWeight: '800', color: colors.text, marginBottom: spacing.sm },
});
