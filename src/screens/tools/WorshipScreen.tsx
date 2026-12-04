import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { BackButton } from '../../components/BackButton';
import { Header } from '../../components/Header';
import { Chip } from '../../components/Chip';
import { SponsorSlot } from '../../components/SponsorSlot';
import {
  CLINICS,
  HALAL_AREA_LABEL,
  HALAL_PLACES,
  MOSQUES,
  PRAYER_REGIONS,
  type HalalArea,
  type PrayerRegion,
} from '../../data/worship';
import { useLanguage } from '../../i18n/LanguageProvider';
import { getCurrentCoords, type Coords } from '../../services/location';
import {
  getHalalApiKeys,
  mapSearchUrl,
  placeMapUrl,
  searchHalalPlaces,
  seedPlacesNear,
  type HalalPlace,
  type MapProvider,
} from '../../services/halalPlacesService';
import { colors, radius, shadow, spacing, urduText } from '../../theme/theme';
import { placeCall } from '../../utils/call';
import { SymptomHospital } from './SymptomHospital';

export type WorshipSection = 'all' | 'prayer' | 'mosque' | 'clinic' | 'halal';

type Props = { onBack?: () => void; section?: WorshipSection };

const MAP_PROVIDERS: { id: MapProvider; label: string }[] = [
  { id: 'google', label: 'Google Maps' },
  { id: 'naver', label: '네이버지도' },
  { id: 'kakao', label: '카카오맵' },
];

const AREA_ORDER: HalalArea[] = ['seoul', 'ansan', 'hwaseong', 'changwon', 'gimhae', 'busan'];

const SECTION_TITLE = {
  all: 'hubLifeTitle',
  prayer: 'prayerTitle',
  mosque: 'mosqueTitle',
  clinic: 'clinicTitle',
  halal: 'halalTitle',
} as const;

export function WorshipScreen({ onBack, section = 'all' }: Props) {
  const { t, bi, isRTL } = useLanguage();
  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  const currentMonth = new Date().getMonth() + 1;
  const [regionId, setRegionId] = useState<PrayerRegion['id']>('gyeongnam');
  const [month, setMonth] = useState(currentMonth);

  const [coords, setCoords] = useState<Coords | null>(null);
  const [searching, setSearching] = useState(false);
  const [apiPlaces, setApiPlaces] = useState<HalalPlace[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [area, setArea] = useState<HalalArea | 'all'>('all');
  /** clinic 섹션 상단 세그먼트: 증상별 병원·문진 ↔ 무료진료소 */
  const [clinicView, setClinicView] = useState<'symptom' | 'free'>('symptom');

  const region = PRAYER_REGIONS.find((item) => item.id === regionId) ?? PRAYER_REGIONS[0];
  const monthRow = region.months.find((row) => row.month === month) ?? region.months[0];
  const apiKeys = getHalalApiKeys();

  const seedPlaces = useMemo(() => {
    const list = coords
      ? seedPlacesNear(coords, 30)
      : HALAL_PLACES.map((place) => ({
          id: `seed-${place.id}`,
          name: place.name.ko,
          address: place.address,
          phone: place.phone,
          latitude: place.latitude,
          longitude: place.longitude,
          source: 'seed' as const,
          cert: place.cert,
          kind: place.kind,
          distanceKm: undefined,
        }));
    return list;
  }, [coords]);

  const filteredSeed = useMemo(() => {
    if (area === 'all') return seedPlaces;
    return seedPlaces.filter((place) => {
      const seed = HALAL_PLACES.find((item) => `seed-${item.id}` === place.id);
      return seed?.area === area;
    });
  }, [area, seedPlaces]);

  const runSearch = useCallback(async () => {
    setSearching(true);
    setMessage(null);
    const location = await getCurrentCoords();
    if (!location.ok) {
      setSearching(false);
      setMessage(location.reason === 'denied' ? t('halalDenied') : t('halalUnavailable'));
      return;
    }
    setCoords(location.coords);
    if (!apiKeys.kakao && !apiKeys.google) {
      setSearching(false);
      setMessage(t('halalNoKey'));
      return;
    }
    const outcome = await searchHalalPlaces(location.coords, 5000);
    setApiPlaces(outcome.places);
    setSearching(false);
    if (outcome.places.length === 0) setMessage(t('halalApiEmpty'));
  }, [apiKeys.google, apiKeys.kakao, t]);

  const openMap = (url: string) => {
    Linking.openURL(url).catch(() => setMessage(t('halalUnavailable')));
  };

  const openPlaceMap = (place: HalalPlace) => {
    openMap(
      placeMapUrl('google', place.name, place.address, {
        latitude: place.latitude,
        longitude: place.longitude,
      }),
    );
  };

  const certLabel = (cert?: HalalPlace['cert']) => {
    if (cert === 'kmf') return t('halalCertKmf');
    if (cert === 'muslim') return t('halalCertMuslim');
    if (cert === 'self') return t('halalCertSelf');
    return '';
  };

  const kindLabel = (kind?: HalalPlace['kind']) => (kind === 'mart' ? t('halalKindMart') : t('halalKindRestaurant'));

  return (
    <View style={styles.screen}>
      <Header
        title={t(SECTION_TITLE[section])}
        subtitle={t('appName')}
        right={onBack ? <BackButton onPress={onBack} label={t('back')} /> : undefined}
      />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* 예배 시간 */}
        {section === 'all' || section === 'prayer' ? (
        <View style={styles.card}>
          <Text style={[styles.cardTitle, { textAlign }, textDir]}>{t('prayerTitle')}</Text>
          <Text style={[styles.helper, { textAlign }, textDir]}>{t('prayerHint')}</Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {PRAYER_REGIONS.map((item) => (
              <Chip
                key={item.id}
                label={bi(item.name)}
                active={regionId === item.id}
                onPress={() => setRegionId(item.id)}
                rtl={isRTL}
              />
            ))}
          </ScrollView>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.monthRow}>
            {region.months.map((row) => {
              const active = month === row.month;
              return (
                <Pressable
                  key={row.month}
                  onPress={() => setMonth(row.month)}
                  style={[styles.monthChip, active && styles.monthChipActive]}
                >
                  <Text style={[styles.monthChipText, active && styles.monthChipTextActive]}>
                    {row.month}
                    {t('monthUnit')}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.prayerGrid}>
            {(
              [
                ['fajr', monthRow.fajr],
                ['dhuhr', monthRow.dhuhr],
                ['asr', monthRow.asr],
                ['maghrib', monthRow.maghrib],
                ['isha', monthRow.isha],
              ] as const
            ).map(([key, value]) => (
              <View key={key} style={styles.prayerCell}>
                <Text style={[styles.prayerLabel, isRTL ? urduText : null]}>{t(key)}</Text>
                <Text style={styles.prayerTime}>{value}</Text>
              </View>
            ))}
          </View>
          <Text style={[styles.caption, { textAlign }, textDir]}>{t('prayerMethod')}</Text>
        </View>
        ) : null}

        {/* 모스크 */}
        {section === 'all' || section === 'mosque' ? (
        <Text style={[styles.sectionTitle, { textAlign }, textDir]}>{t('mosqueTitle')}</Text>
        ) : null}
        {(section === 'all' || section === 'mosque' ? MOSQUES : []).map((mosque) => (
          <View key={mosque.id} style={styles.placeCard}>
            <View style={[styles.placeHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Ionicons name="moon-outline" size={18} color={colors.primary} />
              <Text style={[styles.placeName, { textAlign }, textDir]}>{bi(mosque.name)}</Text>
              <Text style={styles.placeCity}>{bi(mosque.city)}</Text>
            </View>
            <Text style={[styles.placeAddress, { textAlign }, textDir]}>{mosque.address}</Text>
            <Text style={[styles.placeNote, { textAlign }, textDir]}>{bi(mosque.note)}</Text>
            <View style={[styles.actions, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              {mosque.phone ? (
                <Pressable
                  onPress={() =>
                    placeCall(mosque.phone!, {
                      title: t('callConfirmTitle'),
                      body: t('callConfirmBody', { name: bi(mosque.name), number: mosque.phone! }),
                      cancel: t('cancel'),
                      confirm: t('call'),
                      failure: t('callFailed', { number: mosque.phone! }),
                    })
                  }
                  style={({ pressed }) => [styles.actionButton, pressed && { opacity: 0.8 }]}
                >
                  <Ionicons name="call" size={14} color={colors.primaryDark} />
                  <Text style={styles.actionText}>{mosque.phone}</Text>
                </Pressable>
              ) : null}
              <Pressable
                onPress={() => openMap(mapSearchUrl('google', `${bi(mosque.name)} ${mosque.address}`))}
                style={({ pressed }) => [styles.actionButton, pressed && { opacity: 0.8 }]}
              >
                <Ionicons name="map" size={14} color={colors.primaryDark} />
                <Text style={styles.actionText}>{t('mapOpen')}</Text>
              </Pressable>
            </View>
          </View>
        ))}

        {/* 🏥 병원·문진·무료진료소 */}
        {section === 'all' || section === 'clinic' ? (
        <Text style={[styles.sectionTitle, { textAlign }, textDir]}>{t('clinicTitle')}</Text>
        ) : null}
        {section === 'all' || section === 'clinic' ? (
        <View style={[styles.segment, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          {([
            ['symptom', 'hospitalSegSymptom'],
            ['free', 'hospitalSegFree'],
          ] as const).map(([id, key]) => {
            const active = clinicView === id;
            return (
              <Pressable
                key={id}
                onPress={() => setClinicView(id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [styles.segmentButton, active && styles.segmentButtonActive, pressed && { opacity: 0.85 }]}
              >
                <Text
                  style={[styles.segmentText, active && styles.segmentTextActive, { textAlign: 'center' }, isRTL ? urduText : null]}
                >
                  {t(key)}
                </Text>
              </Pressable>
            );
          })}
        </View>
        ) : null}
        {section === 'all' || section === 'clinic' ? (
          clinicView === 'symptom' ? (
            <SymptomHospital />
          ) : (
            <Text style={[styles.helper, { textAlign }, textDir]}>{t('hospitalFreeNote')}</Text>
          )
        ) : null}
        {(section === 'all' || section === 'clinic') && clinicView === 'free' ? CLINICS.map((clinic) => (
          <View key={clinic.id} style={styles.placeCard}>
            <Text style={[styles.placeName, { textAlign }, textDir]}>{bi(clinic.name)}</Text>
            <Text style={[styles.placeAddress, { textAlign }, textDir]}>{clinic.address}</Text>
            <View style={[styles.inlineRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Ionicons name="time-outline" size={13} color={colors.textFaint} />
              <Text style={[styles.inlineText, { textAlign }, textDir]}>{bi(clinic.when)}</Text>
            </View>
            <Text style={[styles.placeNote, { textAlign }, textDir]}>{bi(clinic.note)}</Text>
            <View style={[styles.actions, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Pressable
                onPress={() =>
                  placeCall(clinic.phone, {
                    title: t('callConfirmTitle'),
                    body: t('callConfirmBody', { name: bi(clinic.name), number: clinic.phone }),
                    cancel: t('cancel'),
                    confirm: t('call'),
                    failure: t('callFailed', { number: clinic.phone }),
                  })
                }
                style={({ pressed }) => [styles.actionButton, pressed && { opacity: 0.8 }]}
              >
                <Ionicons name="call" size={14} color={colors.primaryDark} />
                <Text style={styles.actionText}>{clinic.phone}</Text>
              </Pressable>
            </View>
          </View>
        )) : null}

        {/* 할랄 음식점 */}
        {section === 'all' || section === 'halal' ? (
        <View style={[styles.card, styles.halalCard]}>
          <View style={[styles.placeHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Ionicons name="location" size={18} color={colors.primary} />
            <Text style={[styles.cardTitle, { flex: 1, textAlign }, textDir]}>{t('halalTitle')}</Text>
          </View>
          <Text style={[styles.helper, { textAlign }, textDir]}>{t('halalIntro')}</Text>

          <Pressable
            onPress={runSearch}
            disabled={searching}
            style={({ pressed }) => [styles.primaryButton, searching && { opacity: 0.7 }, pressed && { opacity: 0.85 }]}
          >
            {searching ? (
              <ActivityIndicator color={colors.white} size="small" />
            ) : (
              <Ionicons name="navigate" size={16} color={colors.white} />
            )}
            <Text style={styles.primaryButtonText}>{searching ? t('halalSearching') : t('halalFind')}</Text>
          </Pressable>

          {message ? (
            <Text style={[styles.message, { textAlign }, textDir]}>{message}</Text>
          ) : null}

          {coords ? (
            <Text style={[styles.caption, { textAlign }, textDir]}>
              {`${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`}
            </Text>
          ) : null}

          {/* 스폰서 슬롯: 목록 최상단, [추천 · Sponsor] 배지 + 점선 테두리로 공익 정보와 분리 */}
          <SponsorSlot />

          {apiPlaces.length > 0 ? (
            <View style={styles.apiList}>
              <Text style={[styles.subTitle, { textAlign }, textDir]}>
                {`${t('halalSourceApi')} · ${apiPlaces.length}`}
              </Text>
              {apiPlaces.slice(0, 10).map((place) => (
                <View key={place.id} style={styles.apiRow}>
                  <View style={styles.apiText}>
                    <Text style={[styles.apiName, { textAlign }, textDir]} numberOfLines={1}>
                      {place.name}
                    </Text>
                    <Text style={[styles.apiAddress, { textAlign }, textDir]} numberOfLines={1}>
                      {place.address || place.category || ''}
                    </Text>
                  </View>
                  {typeof place.distanceKm === 'number' ? (
                    <Text style={styles.distance}>{t('halalDistance', { km: place.distanceKm.toFixed(1) })}</Text>
                  ) : null}
                  {place.phone ? (
                    <Pressable
                      onPress={() =>
                        placeCall(place.phone!, {
                          title: t('callConfirmTitle'),
                          body: t('callConfirmBody', { name: place.name, number: place.phone! }),
                          cancel: t('cancel'),
                          confirm: t('call'),
                          failure: t('callFailed', { number: place.phone! }),
                        })
                      }
                      hitSlop={8}
                      accessibilityRole="button"
                    >
                      <Ionicons name="call-outline" size={18} color={colors.primary} />
                    </Pressable>
                  ) : null}
                  <Pressable onPress={() => openPlaceMap(place)} hitSlop={8}>
                    <Ionicons name="map-outline" size={18} color={colors.primary} />
                  </Pressable>
                </View>
              ))}
            </View>
          ) : null}

          <Text style={[styles.subTitle, { textAlign }, textDir]}>{t('halalSeedTitle')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            <Chip label={t('all')} active={area === 'all'} onPress={() => setArea('all')} rtl={isRTL} />
            {AREA_ORDER.map((key) => (
              <Chip
                key={key}
                label={bi(HALAL_AREA_LABEL[key])}
                active={area === key}
                onPress={() => setArea(key)}
                rtl={isRTL}
              />
            ))}
          </ScrollView>

          {filteredSeed.map((place) => {
            const seed = HALAL_PLACES.find((item) => `seed-${item.id}` === place.id);
            const name = seed ? bi(seed.name) : place.name;
            return (
              <View key={place.id} style={styles.seedCard}>
                <View style={[styles.seedHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                  <Text style={[styles.seedName, { textAlign }, textDir]} numberOfLines={2}>
                    {name}
                  </Text>
                  {typeof place.distanceKm === 'number' ? (
                    <Text style={styles.distance}>{t('halalDistance', { km: place.distanceKm.toFixed(1) })}</Text>
                  ) : null}
                </View>
                <View style={[styles.tagRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                  <Text style={styles.tag}>{certLabel(place.cert)}</Text>
                  <Text style={[styles.tag, styles.tagSoft]}>{kindLabel(place.kind)}</Text>
                </View>
                <Text style={[styles.apiAddress, { textAlign }, textDir]}>{place.address}</Text>
                {seed?.tip ? (
                  <Text style={[styles.placeNote, { textAlign }, textDir]}>{bi(seed.tip)}</Text>
                ) : (
                  <Text style={[styles.placeNote, { textAlign }, textDir]}>{t('halalTipDefault')}</Text>
                )}
                <View style={[styles.actions, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                  {place.phone ? (
                    <Pressable
                      onPress={() =>
                        placeCall(place.phone!, {
                          title: t('callConfirmTitle'),
                          body: t('callConfirmBody', { name, number: place.phone! }),
                          cancel: t('cancel'),
                          confirm: t('call'),
                          failure: t('callFailed', { number: place.phone! }),
                        })
                      }
                      style={({ pressed }) => [styles.actionButton, pressed && { opacity: 0.8 }]}
                    >
                      <Ionicons name="call" size={14} color={colors.primaryDark} />
                      <Text style={styles.actionText}>{place.phone}</Text>
                    </Pressable>
                  ) : null}
                  <Pressable
                    onPress={() => openPlaceMap(place)}
                    style={({ pressed }) => [styles.actionButton, pressed && { opacity: 0.8 }]}
                  >
                    <Ionicons name="map" size={14} color={colors.primaryDark} />
                    <Text style={styles.actionText}>{t('mapOpen')}</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}

          <Text style={[styles.subTitle, { textAlign }, textDir]}>{t('halalSearchMaps')}</Text>
          <View style={styles.mapBlock}>
            <Text style={[styles.mapQueryLabel, { textAlign }, textDir]}>{t('halalKindRestaurant')}</Text>
            <View style={[styles.mapRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              {MAP_PROVIDERS.map((provider) => (
                <Pressable
                  key={`${provider.id}-restaurant`}
                  onPress={() => openMap(mapSearchUrl(provider.id, '할랄 음식점', coords ?? undefined))}
                  style={({ pressed }) => [styles.mapButton, pressed && { opacity: 0.8 }]}
                >
                  <Ionicons name="navigate-outline" size={13} color={colors.primaryDark} />
                  <Text style={styles.mapButtonText}>{provider.label}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={[styles.mapQueryLabel, { textAlign }, textDir]}>{t('halalKindMart')}</Text>
            <View style={[styles.mapRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              {MAP_PROVIDERS.map((provider) => (
                <Pressable
                  key={`${provider.id}-mart`}
                  onPress={() => openMap(mapSearchUrl(provider.id, '할랄 마트', coords ?? undefined))}
                  style={({ pressed }) => [styles.mapButton, pressed && { opacity: 0.8 }]}
                >
                  <Ionicons name="navigate-outline" size={13} color={colors.primaryDark} />
                  <Text style={styles.mapButtonText}>{provider.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.tipsBox}>
            <Text style={[styles.tipsTitle, { textAlign }, textDir]}>{t('halalTipTitle')}</Text>
            {[t('halalTip1'), t('halalTip2'), t('halalTip3'), t('halalTip4')].map((tip) => (
              <Text key={tip} style={[styles.tipText, { textAlign }, textDir]}>
                {`• ${tip}`}
              </Text>
            ))}
          </View>
          <Text style={[styles.caption, { textAlign }, textDir]}>{t('halalApiNote')}</Text>
        </View>
        ) : null}

        <Text style={[styles.notice, { textAlign }, textDir]}>{t('disclaimer')}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  halalCard: { marginTop: spacing.md },
  cardTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
  helper: { fontSize: 12, lineHeight: 18, color: colors.textMuted, marginTop: 4, marginBottom: spacing.sm },
  segment: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    padding: 4,
    gap: 4,
    marginBottom: spacing.md,
  },
  segmentButton: {
    flex: 1,
    borderRadius: radius.sm,
    paddingVertical: 8,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentButtonActive: { backgroundColor: colors.white, ...shadow.card },
  segmentText: { fontSize: 12, fontWeight: '800', color: colors.primaryDark, lineHeight: 17 },
  segmentTextActive: { color: colors.primaryDark },
  chipRow: { paddingVertical: 2 },
  monthRow: { paddingVertical: 2, marginBottom: spacing.sm },
  monthChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 6,
    backgroundColor: colors.surface,
  },
  monthChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  monthChipText: { fontSize: 11.5, color: colors.textMuted, fontWeight: '700' },
  monthChipTextActive: { color: colors.white },
  prayerGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  prayerCell: { flex: 1, alignItems: 'center', gap: 2 },
  prayerLabel: { fontSize: 10.5, color: colors.textFaint, fontWeight: '700' },
  prayerTime: { fontSize: 13.5, color: colors.text, fontWeight: '800' },
  caption: { fontSize: 11, color: colors.textFaint, marginTop: spacing.sm, lineHeight: 17 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.text, marginTop: spacing.md, marginBottom: spacing.sm },
  placeCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadow.card,
  },
  placeHeader: { alignItems: 'center', gap: spacing.sm, marginBottom: 4 },
  placeName: { flex: 1, fontSize: 14, fontWeight: '800', color: colors.text, lineHeight: 21 },
  placeCity: { fontSize: 10.5, color: colors.textFaint, fontWeight: '700' },
  placeAddress: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  placeNote: { fontSize: 11.5, color: colors.textFaint, lineHeight: 18, marginTop: 4 },
  inlineRow: { alignItems: 'center', gap: 4, marginTop: 4 },
  inlineText: { fontSize: 11.5, color: colors.textMuted },
  actions: { gap: spacing.sm, marginTop: spacing.sm, flexWrap: 'wrap' },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  actionText: { fontSize: 11.5, fontWeight: '700', color: colors.primaryDark },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 12,
    marginTop: spacing.xs,
  },
  primaryButtonText: { color: colors.white, fontSize: 14, fontWeight: '800' },
  message: { fontSize: 12, color: colors.textMuted, lineHeight: 18, marginTop: spacing.sm },
  apiList: { marginTop: spacing.sm },
  subTitle: { fontSize: 12.5, fontWeight: '800', color: colors.primaryDark, marginTop: spacing.md, marginBottom: 6 },
  apiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 7,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  apiText: { flex: 1 },
  apiName: { fontSize: 13, fontWeight: '700', color: colors.text },
  apiAddress: { fontSize: 11.5, color: colors.textFaint, marginTop: 1 },
  distance: { fontSize: 11, fontWeight: '800', color: colors.primary },
  seedCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  seedHeader: { alignItems: 'center', gap: spacing.sm },
  seedName: { flex: 1, fontSize: 13.5, fontWeight: '800', color: colors.text, lineHeight: 20 },
  tagRow: { gap: 5, marginTop: 4, flexWrap: 'wrap' },
  tag: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primaryDark,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  tagSoft: { color: colors.textMuted, backgroundColor: colors.background },
  mapRow: { gap: spacing.sm, flexWrap: 'wrap' },
  mapBlock: { gap: 2 },
  mapQueryLabel: { fontSize: 11, fontWeight: '700', color: colors.textMuted, marginTop: 6, marginBottom: 4 },
  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  mapButtonText: { fontSize: 11.5, fontWeight: '700', color: colors.primaryDark },
  tipsBox: {
    marginTop: spacing.md,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 3,
  },
  tipsTitle: { fontSize: 12.5, fontWeight: '800', color: '#92400E', marginBottom: 2 },
  tipText: { fontSize: 12, lineHeight: 18, color: '#78350F' },
  notice: { fontSize: 11, lineHeight: 18, color: colors.textFaint, marginTop: spacing.md },
});
