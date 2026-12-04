import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { BackButton } from '../../components/BackButton';
import { FormField } from '../../components/FormField';
import { Header } from '../../components/Header';
import { holidayFor, holidayLabel, isEidDay, isKoreanHoliday, monthEvents } from '../../data/holidays';
import { useLanguage } from '../../i18n/LanguageProvider';
import {
  daysInMonth,
  dateKey,
  emptyDay,
  estimateMonthPay,
  loadAttendance,
  monthTotals,
  saveAttendance,
  weekdayOfFirst,
  type AttendanceMap,
  type DayRecord,
  type WorkType,
} from '../../services/attendance';
import { MIN_HOURLY_WAGE_2026 } from '../../services/payroll';
import { colors, radius, shadow, spacing, urduText } from '../../theme/theme';
import { parseNumber, won } from '../../utils/format';

export type PayCalcPrefill = {
  monthlyHours: number;
  overtimeHours: number;
  nightHours: number;
  holidayHours: number;
  /** 같은 달력 기록을 다시 보냈을 때도 입력값이 갱신되도록 하는 구분자 */
  token?: number;
};

type Props = {
  onBack: () => void;
  onSendToPayCalc: (data: PayCalcPrefill) => void;
};

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
const WEEKDAYS_UR = ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'];

function toText(value: number): string {
  return String(Math.round(value * 10) / 10);
}

/** 월간 달력에서 날짜를 눌러 출근·연장·야간·휴일 시간을 기록하고 월 급여를 합산합니다. */
export function AttendanceScreen({ onBack, onSendToPayCalc }: Props) {
  const { t, bi, isRTL } = useLanguage();
  const today = useMemo(() => new Date(), []);
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [map, setMap] = useState<AttendanceMap>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [draftType, setDraftType] = useState<WorkType>('work');
  const [draft, setDraft] = useState<DayRecord>(emptyDay('work'));
  const [savedNotice, setSavedNotice] = useState(false);
  const [prefillNotice, setPrefillNotice] = useState(false);

  useEffect(() => {
    let mounted = true;
    loadAttendance().then((loaded) => {
      if (mounted) setMap(loaded);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const totals = useMemo(() => monthTotals(map, year, month), [map, year, month]);
  const estimate = useMemo(() => estimateMonthPay(totals), [totals]);
  const days = daysInMonth(year, month);
  const firstWeekday = weekdayOfFirst(year, month);
  const todayKey = dateKey(today.getFullYear(), today.getMonth() + 1, today.getDate());
  const monthHolidays = useMemo(() => monthEvents(year, month), [year, month]);
  const weekdayLabels = isRTL ? WEEKDAYS_UR : WEEKDAYS;
  const selectedInfo = selected ? holidayFor(selected) : null;
  const selectedKr = Boolean(selectedInfo && selectedInfo.kind === 'kr');
  const selectedEid = Boolean(selectedInfo && (selectedInfo.kind === 'eid' || selectedInfo.eidName));
  const selectedEidName = selectedInfo?.eidName ?? (selectedInfo?.kind === 'eid' ? selectedInfo.name : undefined);

  const shiftMonth = useCallback(
    (delta: number) => {
      const next = new Date(year, month - 1 + delta, 1);
      setYear(next.getFullYear());
      setMonth(next.getMonth() + 1);
      setSelected(null);
      setSavedNotice(false);
      setPrefillNotice(false);
    },
    [year, month],
  );

  const openDay = useCallback(
    (key: string) => {
      const record = map[key] ?? emptyDay('off');
      setSelected(key);
      setDraftType(record.type);
      setDraft(record);
      setSavedNotice(false);
      setPrefillNotice(false);
    },
    [map],
  );

  const changeType = useCallback((type: WorkType) => {
    setDraftType(type);
    setDraft(emptyDay(type));
    setSavedNotice(false);
  }, []);

  const setField = useCallback((field: keyof Omit<DayRecord, 'type'>, text: string) => {
    const value = Math.max(0, parseNumber(text));
    setDraft((prev) => ({ ...prev, [field]: value }));
    setSavedNotice(false);
  }, []);

  const persist = useCallback(async () => {
    if (!selected) return;
    const next: AttendanceMap = {
      ...map,
      [selected]: {
        type: draftType,
        regular: Math.max(0, draft.regular),
        overtime: Math.max(0, draft.overtime),
        night: Math.max(0, draft.night),
        holiday: Math.max(0, draft.holiday),
      },
    };
    setMap(next);
    await saveAttendance(next);
    setSavedNotice(true);
  }, [draft, draftType, map, selected]);

  const removeRecord = useCallback(async () => {
    if (!selected) return;
    const next = { ...map };
    delete next[selected];
    setMap(next);
    await saveAttendance(next);
    setSelected(null);
  }, [map, selected]);

  const sendToPayCalc = useCallback(() => {
    onSendToPayCalc({
      monthlyHours: Math.round(totals.regular),
      overtimeHours: Math.round(totals.overtime),
      nightHours: Math.round(totals.night),
      holidayHours: Math.round(totals.holiday),
    });
    setPrefillNotice(true);
  }, [onSendToPayCalc, totals]);

  const textAlign = isRTL ? 'right' : 'left';
  const textDir = isRTL ? urduText : null;

  const moneyRows: { label: string; value: string; strong?: boolean }[] = [
    { label: t('basePay'), value: won(estimate.basePay) },
    { label: t('overtimePay'), value: won(estimate.overtimePay) },
    { label: t('nightPay'), value: won(estimate.nightPay) },
    { label: t('holidayPay'), value: won(estimate.holidayPay) },
    { label: `${t('weeklyHolidayPay')} (${estimate.weeklyHolidayHours}h)`, value: won(estimate.weeklyHolidayPay) },
    { label: t('expectedPayGross'), value: won(estimate.grossPay), strong: true },
  ];

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
  for (let d = 1; d <= days; d += 1) cells.push(d);

  return (
    <View style={styles.screen}>
      <Header title={t('attendanceTitle')} subtitle={t('appName')} right={<BackButton onPress={onBack} label={t('back')} />} />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.intro, { textAlign }, textDir]}>{t('attendanceIntro')}</Text>

        <View style={styles.card}>
          <View style={[styles.monthRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Pressable
              onPress={() => shiftMonth(-1)}
              accessibilityLabel={t('monthPrev')}
              hitSlop={8}
              style={({ pressed }) => [styles.monthButton, pressed && { opacity: 0.6 }]}
            >
              <Ionicons name={isRTL ? 'chevron-forward' : 'chevron-back'} size={18} color={colors.primaryDark} />
            </Pressable>
            <Text style={styles.monthTitle}>
              {year}. {String(month).padStart(2, '0')}
            </Text>
            <Pressable
              onPress={() => shiftMonth(1)}
              accessibilityLabel={t('monthNext')}
              hitSlop={8}
              style={({ pressed }) => [styles.monthButton, pressed && { opacity: 0.6 }]}
            >
              <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={18} color={colors.primaryDark} />
            </Pressable>
          </View>

          <View style={styles.weekRow}>
            {weekdayLabels.map((label, index) => (
              <Text
                key={label}
                style={[styles.weekLabel, index === 0 && styles.sunday, index === 6 && styles.saturday]}
              >
                {label}
              </Text>
            ))}
          </View>

          <View style={styles.grid}>
            {cells.map((day, index) => {
              if (day === null) {
                return <View key={`empty-${index}`} style={styles.cell} />;
              }
              const key = dateKey(year, month, day);
              const record = map[key];
              const isSelected = selected === key;
              const isToday = key === todayKey;
              const krHoliday = isKoreanHoliday(key);
              const eidDay = isEidDay(key);
              return (
                <Pressable
                  key={key}
                  onPress={() => openDay(key)}
                  accessibilityRole="button"
                  accessibilityLabel={`${day}${krHoliday || eidDay ? ' · ' + holidayLabel(holidayFor(key)?.name ?? { ur: '', ko: '' }, holidayFor(key)?.sub, isRTL ? 'ur' : 'ko') : ''}`}
                  style={({ pressed }) => [styles.cell, pressed && { opacity: 0.7 }]}
                >
                  <View
                    style={[
                      styles.dayBox,
                      krHoliday && styles.dayHoliday,
                      record?.type === 'work' && styles.dayWork,
                      record?.type === 'special' && styles.daySpecial,
                      isToday && styles.dayToday,
                      isSelected && styles.daySelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        krHoliday && !record && styles.dayTextHoliday,
                        record?.type === 'work' && styles.dayTextOnDark,
                        record?.type === 'special' && styles.dayTextOnAccent,
                        isSelected && styles.dayTextSelected,
                        isToday && !record && styles.dayTextToday,
                      ]}
                    >
                      {day}
                    </Text>
                    {eidDay ? <Text style={styles.eidDot}>🌙</Text> : null}
                    {record && record.type !== 'off' ? <View style={styles.dot} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>

          <View style={[styles.legendRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <View style={[styles.legendItem, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
              <Text style={styles.legendText}>{t('calLegendWork')}</Text>
            </View>
            <View style={[styles.legendItem, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <View style={[styles.legendDot, { backgroundColor: colors.accent }]} />
              <Text style={styles.legendText}>{t('calLegendSpecial')}</Text>
            </View>
            <View style={[styles.legendItem, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <View style={[styles.legendDot, { backgroundColor: colors.border }]} />
              <Text style={styles.legendText}>{t('calLegendOff')}</Text>
            </View>
            <View style={[styles.legendItem, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <View style={[styles.legendDot, styles.legendDotHoliday]} />
              <Text style={styles.legendText}>{t('calLegendHoliday')}</Text>
            </View>
            <View style={[styles.legendItem, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Text style={styles.legendText}>🌙</Text>
              <Text style={styles.legendText}>{t('calLegendEid')}</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={[styles.cardTitle, { textAlign }, textDir]}>{t('holidayMonthTitle')}</Text>
          {monthHolidays.length === 0 ? (
            <Text style={[styles.hint, { textAlign }, textDir]}>{t('holidayMonthEmpty')}</Text>
          ) : (
            monthHolidays.map((event) => (
              <View
                key={`${event.dateKey}-${event.info.kind}`}
                style={[styles.holidayRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
              >
                <Text style={styles.holidayDate}>
                  {`${String(event.day).padStart(2, '0')}(${weekdayLabels[new Date(year, month - 1, event.day).getDay()]})`}
                </Text>
                <Text style={styles.holidayEmoji}>{event.info.kind === 'eid' ? '🌙' : '🎉'}</Text>
                <Text
                  style={[
                    styles.holidayName,
                    event.info.kind === 'eid' && styles.holidayNameEid,
                    { flex: 1, textAlign },
                    isRTL ? urduText : null,
                  ]}
                  numberOfLines={2}
                >
                  {holidayLabel(event.info.name, event.info.sub, isRTL ? 'ur' : 'ko')}
                </Text>
                <Text style={[styles.holidayTag, event.info.kind === 'eid' && styles.holidayTagEid]}>
                  {event.info.kind === 'eid' ? t('holidayEidBadge') : t('holidayPayBadge')}
                </Text>
              </View>
            ))
          )}
          <Text style={[styles.footnote, { textAlign }, textDir]}>{t('holidayPayNote')}</Text>
          <Text style={[styles.footnote, { textAlign }, textDir]}>{t('holidayTempNote')}</Text>
        </View>

        {selected ? (
          <View style={styles.card}>
            <Text style={[styles.cardTitle, { textAlign }, textDir]}>
              {t('dayRecordTitle', { date: selected })}
            </Text>

            {selectedInfo ? (
              <View style={[styles.banner, selectedEid && !selectedKr ? styles.bannerEid : null]}>
                {selectedKr ? (
                  <>
                    <Text style={styles.bannerName}>
                      {`🎉 ${holidayLabel(selectedInfo.name, selectedInfo.sub, 'ko')}`}
                    </Text>
                    <Text style={styles.bannerNameUr}>
                      {holidayLabel(selectedInfo.name, selectedInfo.sub, 'ur')}
                    </Text>
                    <Text style={styles.bannerPay}>{t('holidayPayShort')}</Text>
                  </>
                ) : null}

                {selectedEid && selectedEidName ? (
                  <>
                    <Text style={[styles.bannerName, styles.bannerNameEid]}>{`🌙 ${selectedEidName.ko}`}</Text>
                    <Text style={[styles.bannerNameUr, styles.bannerNameUrEid]}>{selectedEidName.ur}</Text>
                    <Text style={styles.bannerPayEid}>{t('holidayEidNotice')}</Text>
                  </>
                ) : null}

                {selectedInfo?.note ? (
                  <Text style={[styles.bannerNote, { textAlign }, textDir]}>{bi(selectedInfo.note)}</Text>
                ) : null}
                {selectedEid ? (
                  <Text style={[styles.bannerNote, { textAlign }, textDir]}>{t('holidayEidShift')}</Text>
                ) : null}

                {selectedKr ? (
                  <Pressable
                    onPress={() => changeType('special')}
                    accessibilityRole="button"
                    style={({ pressed }) => [styles.bannerButton, pressed && { opacity: 0.85 }]}
                  >
                    <Ionicons name="time-outline" size={14} color={colors.danger} />
                    <Text style={styles.bannerButtonText}>{t('holidayRecordSpecial')}</Text>
                  </Pressable>
                ) : null}
              </View>
            ) : null}

            <View style={[styles.typeRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              {(['work', 'off', 'special'] as WorkType[]).map((type) => {
                const label = type === 'work' ? t('typeWork') : type === 'off' ? t('typeOff') : t('typeSpecial');
                const active = draftType === type;
                return (
                  <Pressable
                    key={type}
                    onPress={() => changeType(type)}
                    style={({ pressed }) => [styles.typeChip, active && styles.typeChipActive, pressed && { opacity: 0.8 }]}
                  >
                    <Text style={[styles.typeChipText, active && styles.typeChipTextActive]}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>

            <FormField label={t('regularHoursLabel')} value={toText(draft.regular)} onChangeText={(v) => setField('regular', v)} suffix="h" />
            <FormField label={t('overtimeLabel')} value={toText(draft.overtime)} onChangeText={(v) => setField('overtime', v)} suffix="h" hint={t('nightOverlapHint')} />
            <FormField label={t('nightLabel')} value={toText(draft.night)} onChangeText={(v) => setField('night', v)} suffix="h" />
            <FormField label={t('holidayLabel')} value={toText(draft.holiday)} onChangeText={(v) => setField('holiday', v)} suffix="h" />

            <View style={[styles.saveRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Pressable
                onPress={persist}
                accessibilityRole="button"
                style={({ pressed }) => [styles.primaryButton, pressed && { opacity: 0.85 }]}
              >
                <Ionicons name="checkmark" size={16} color={colors.white} />
                <Text style={styles.primaryButtonText}>{t('save')}</Text>
              </Pressable>
              <Pressable
                onPress={removeRecord}
                accessibilityRole="button"
                style={({ pressed }) => [styles.secondaryButton, pressed && { opacity: 0.7 }]}
              >
                <Text style={styles.secondaryButtonText}>{t('deleteRecord')}</Text>
              </Pressable>
            </View>
            {savedNotice ? (
              <Text style={[styles.savedText, { textAlign }, textDir]}>{t('saved')}</Text>
            ) : null}
          </View>
        ) : (
          <Text style={[styles.hint, { textAlign }, textDir]}>{t('attendanceHint')}</Text>
        )}

        <View style={styles.summaryCard}>
          <Text style={[styles.summaryTitle, { textAlign }, textDir]}>{t('attendanceSummary')}</Text>
          <View style={[styles.summaryStats, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{totals.workDays}</Text>
              <Text style={[styles.statLabel, { textAlign: 'center' }]}>{t('workDays')}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{Math.round(totals.regular)}h</Text>
              <Text style={[styles.statLabel, { textAlign: 'center' }]}>{t('regularHoursShort')}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{Math.round(totals.overtime)}h</Text>
              <Text style={[styles.statLabel, { textAlign: 'center' }]}>{t('overtimeHoursShort')}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{Math.round(totals.night)}h</Text>
              <Text style={[styles.statLabel, { textAlign: 'center' }]}>{t('nightHoursShort')}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{Math.round(totals.holiday)}h</Text>
              <Text style={[styles.statLabel, { textAlign: 'center' }]}>{t('holidayHoursShort')}</Text>
            </View>
          </View>

          {totals.workDays === 0 && totals.regular + totals.overtime + totals.night + totals.holiday === 0 ? (
            <Text style={[styles.emptyText, { textAlign }, textDir]}>{t('attendanceEmpty')}</Text>
          ) : (
            <View style={styles.payBox}>
              {moneyRows.map((row) => (
                <View key={row.label} style={[styles.payRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                  <Text style={[styles.payLabel, row.strong && styles.payLabelStrong, { textAlign }, textDir]}>
                    {row.label}
                  </Text>
                  <Text style={[styles.payValue, row.strong && styles.payValueStrong]}>{row.value}</Text>
                </View>
              ))}
            </View>
          )}

          <Text style={[styles.footnote, { textAlign }, textDir]}>
            {t('minWageInfo')} · {t('estimateNotice')}
          </Text>

          <Pressable
            onPress={sendToPayCalc}
            accessibilityRole="button"
            style={({ pressed }) => [styles.sendButton, pressed && { opacity: 0.85 }]}
          >
            <Ionicons name="calculator-outline" size={17} color={colors.white} />
            <Text style={styles.sendButtonText}>{t('sendToPayCalc')}</Text>
          </Pressable>
          {prefillNotice ? (
            <Text style={[styles.savedText, { textAlign }, textDir]}>{t('sentToPayCalc')}</Text>
          ) : null}
        </View>

        <Text style={[styles.notice, { textAlign }, textDir]}>{t('disclaimer')}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  intro: { fontSize: 13, lineHeight: 21, color: colors.textMuted, marginBottom: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  monthRow: { alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  monthButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  weekRow: { flexDirection: 'row', marginTop: spacing.xs },
  weekLabel: { flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '700', color: colors.textFaint, paddingVertical: 4 },
  sunday: { color: '#DC2626' },
  saturday: { color: '#2563EB' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 2 },
  cell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 3 },
  dayBox: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  dayWork: { backgroundColor: colors.primary },
  daySpecial: { backgroundColor: colors.accent },
  dayHoliday: { backgroundColor: '#FEF2F2' },
  dayTextHoliday: { color: colors.danger, fontWeight: '800' },
  eidDot: { position: 'absolute', top: 1, right: 3, fontSize: 8, lineHeight: 10 },
  dayToday: { borderWidth: 1.5, borderColor: colors.primaryDark },
  daySelected: { borderWidth: 2, borderColor: '#111827' },
  dayText: { fontSize: 12.5, fontWeight: '600', color: colors.textMuted },
  dayTextOnDark: { color: colors.white, fontWeight: '800' },
  dayTextOnAccent: { color: '#78350F', fontWeight: '800' },
  dayTextSelected: { color: colors.white },
  dayTextToday: { color: colors.primaryDark, fontWeight: '800' },
  dot: { position: 'absolute', bottom: 3, width: 3, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.8)' },
  legendRow: { alignItems: 'center', gap: spacing.md, marginTop: spacing.md, flexWrap: 'wrap' },
  legendItem: { alignItems: 'center', gap: 5 },
  legendDot: { width: 9, height: 9, borderRadius: 3 },
  legendDotHoliday: { backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FCA5A5' },
  legendText: { fontSize: 10.5, color: colors.textFaint, fontWeight: '600' },
  cardTitle: { fontSize: 15, fontWeight: '800', color: colors.text, marginBottom: spacing.md },
  typeRow: { gap: spacing.sm, marginBottom: spacing.md },
  typeChip: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingVertical: 9,
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  typeChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  typeChipText: { fontSize: 11, fontWeight: '700', color: colors.textMuted, textAlign: 'center' },
  typeChipTextActive: { color: colors.white },
  saveRow: { alignItems: 'center', gap: spacing.sm, marginTop: spacing.xs },
  primaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 12,
  },
  primaryButtonText: { color: colors.white, fontSize: 13.5, fontWeight: '800' },
  secondaryButton: { paddingHorizontal: spacing.md, paddingVertical: 12 },
  secondaryButtonText: { color: colors.textMuted, fontSize: 12.5, fontWeight: '700' },
  savedText: { fontSize: 11.5, color: colors.primary, fontWeight: '700', marginTop: spacing.sm },
  hint: { fontSize: 12, color: colors.textFaint, marginBottom: spacing.md },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.primarySoft,
    ...shadow.card,
  },
  summaryTitle: { fontSize: 15, fontWeight: '800', color: colors.primaryDark, marginBottom: spacing.sm },
  summaryStats: { gap: spacing.xs, marginBottom: spacing.sm },
  statBox: { flex: 1, backgroundColor: colors.primarySoft, borderRadius: radius.md, paddingVertical: 8 },
  statValue: { fontSize: 14, fontWeight: '800', color: colors.primaryDark, textAlign: 'center' },
  statLabel: { fontSize: 9.5, color: colors.textMuted, fontWeight: '600', marginTop: 1 },
  emptyText: { fontSize: 12, color: colors.textFaint, lineHeight: 18, marginVertical: spacing.sm },
  payBox: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, paddingTop: spacing.sm, marginTop: spacing.xs },
  payRow: { alignItems: 'center', justifyContent: 'space-between', paddingVertical: 2.5, gap: spacing.sm },
  payLabel: { flex: 1, fontSize: 12, color: colors.textMuted },
  payLabelStrong: { color: colors.text, fontWeight: '800' },
  payValue: { fontSize: 12, color: colors.text, fontWeight: '600' },
  payValueStrong: { fontSize: 15, fontWeight: '800', color: colors.primaryDark },
  footnote: { fontSize: 10.5, lineHeight: 16, color: colors.textFaint, marginTop: spacing.sm },
  holidayRow: { alignItems: 'center', gap: 6, paddingVertical: 4 },
  holidayDate: { fontSize: 11.5, fontWeight: '800', color: colors.text },
  holidayEmoji: { fontSize: 11 },
  holidayName: { fontSize: 11.5, color: colors.textMuted, lineHeight: 17 },
  holidayNameEid: { color: '#5B21B6' },
  holidayTag: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primaryDark,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  holidayTagEid: { color: '#5B21B6', backgroundColor: '#F5F3FF' },
  banner: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: 2,
  },
  bannerEid: { backgroundColor: '#F5F3FF', borderColor: '#DDD6FE' },
  bannerName: { fontSize: 13.5, fontWeight: '900', color: '#991B1B', lineHeight: 19 },
  bannerNameEid: { color: '#5B21B6' },
  bannerNameUr: { fontSize: 12, color: '#7F1D1D', textAlign: 'right', writingDirection: 'rtl' },
  bannerNameUrEid: { color: '#6D28D9' },
  bannerPay: { fontSize: 11.5, fontWeight: '800', color: '#991B1B', marginTop: 4, lineHeight: 17 },
  bannerPayEid: { fontSize: 11, fontWeight: '700', color: '#5B21B6', marginTop: 4, lineHeight: 17 },
  bannerNote: { fontSize: 10.5, lineHeight: 16, color: colors.textMuted, marginTop: 2 },
  bannerButton: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  bannerButtonText: { fontSize: 11, fontWeight: '800', color: colors.danger },
  sendButton: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: colors.primaryDark,
    borderRadius: radius.md,
    paddingVertical: 13,
  },
  sendButtonText: { color: colors.white, fontSize: 13.5, fontWeight: '800' },
  notice: { fontSize: 11, lineHeight: 18, color: colors.textFaint },
});
