import type { Bi } from '../i18n/strings';
import type { IconName } from '../types/icons';

export type EmergencyContact = {
  id: string;
  number: string;
  name: Bi;
  /** 무슨 일일 때 거는 번호인지 */
  when: Bi;
  hours: Bi;
  tone: 'danger' | 'primary' | 'info' | 'neutral';
  icon: IconName;
  /** 우선순위가 높은 번호를 위에 크게 */
  featured?: boolean;
};

export type EmergencyGroup = {
  id: string;
  title: Bi;
  contacts: EmergencyContact[];
};

export const EMERGENCY_GROUPS: EmergencyGroup[] = [
  {
    id: 'life',
    title: { ur: 'جان اور حفاظت', ko: '생명·안전' },
    contacts: [
      {
        id: '119',
        number: '119',
        name: { ur: 'فائر بریگیڈ / ایمبولینس', ko: '소방·구급' },
        when: {
          ur: 'آگ، حادثہ، سانس کی تکلیف، بے ہوشی — فوری مدد',
          ko: '화재, 사고, 호흡곤란, 의식 잃음 — 즉시 구조',
        },
        hours: { ur: '24 گھنٹے', ko: '24시간' },
        tone: 'danger',
        icon: 'flame-outline',
        featured: true,
      },
      {
        id: '112',
        number: '112',
        name: { ur: 'پولیس', ko: '경찰' },
        when: {
          ur: 'مار پیٹ، چوری، دھمکی، خطرناک شخص',
          ko: '폭행, 절도, 협박, 위험한 사람',
        },
        hours: { ur: '24 گھنٹے', ko: '24시간' },
        tone: 'info',
        icon: 'shield-outline',
        featured: true,
      },
    ],
  },
  {
    id: 'labor',
    title: { ur: 'کام، تنخواہ اور حادثہ', ko: '노동·임금·산재' },
    contacts: [
      {
        id: '1350',
        number: '1350',
        name: { ur: 'محکمہ محنت مشورہ', ko: '고용노동부 상담' },
        when: {
          ur: 'تنخواہ نہ ملنا، کم تنخواہ، اوور ٹائم، نکاسی، معاہدہ',
          ko: '임금 체불·최저임금·연장수당·해고·근로계약',
        },
        hours: { ur: 'پیر تا جمعہ 09:00–18:00', ko: '평일 09:00~18:00' },
        tone: 'primary',
        icon: 'briefcase-outline',
      },
      {
        id: '1577-0071',
        number: '1577-0071',
        name: { ur: 'غیر ملکی افرادی قوت مشاورت', ko: '외국인력상담센터' },
        when: {
          ur: 'E-9 ملازمت، کمپنی تبدیلی، روزگار کے مسائل',
          ko: 'E-9 취업·사업장 변경·고용 관련',
        },
        hours: { ur: 'پیر تا جمعہ 09:00–18:00', ko: '평일 09:00~18:00' },
        tone: 'primary',
        icon: 'people-outline',
      },
      {
        id: '1588-0075',
        number: '1588-0075',
        name: { ur: 'کام کی چوٹ بیمہ (산재)', ko: '근로복지공단 (산재보험)' },
        when: {
          ur: 'کام کے دوران چوٹ، بیماری، صنعتی حادثہ کی درخواست',
          ko: '업무 중 부상·질병, 산재 신청·진행',
        },
        hours: { ur: 'پیر تا جمعہ 09:00–18:00', ko: '평일 09:00~18:00' },
        tone: 'neutral',
        icon: 'medkit-outline',
      },
    ],
  },
  {
    id: 'stay',
    title: { ur: 'ویزا، اقامت اور مترجم', ko: '체류·비자·통역' },
    contacts: [
      {
        id: '1345',
        number: '1345',
        name: { ur: 'غیر ملکیوں کی جامع معلومات', ko: '외국인종합안내센터' },
        when: {
          ur: 'ویزا، اقامت، رجسٹریشن، مترجم، عام معلومات',
          ko: '비자·체류·외국인등록·통역·생활 안내',
        },
        hours: { ur: 'پیر تا جمعہ 09:00–22:00 (فون چارج)', ko: '평일 09:00~22:00 · 유료' },
        tone: 'info',
        icon: 'globe-outline',
      },
      {
        id: '1366',
        number: '1366',
        name: { ur: 'خواتین کی ہنگامی ہیلپ لائن', ko: '여성긴급전화' },
        when: {
          ur: 'گھریلو تشدد، جنسی ہراسانی، خطرے میں خاتون',
          ko: '가정폭력·성폭력·위기에 처한 여성',
        },
        hours: { ur: '24 گھنٹے', ko: '24시간' },
        tone: 'neutral',
        icon: 'heart-outline',
      },
      {
        id: '129',
        number: '129',
        name: { ur: 'صحت اور سماجی بہبود مشورہ', ko: '보건복지상담센터' },
        when: {
          ur: 'طبی امداد، ادویات کی مدد، سماجی خدمت',
          ko: '의료·복지·생계 지원 상담',
        },
        hours: { ur: '24 گھنٹے', ko: '24시간' },
        tone: 'neutral',
        icon: 'call-outline',
      },
    ],
  },
];

export const ALL_CONTACTS: EmergencyContact[] = EMERGENCY_GROUPS.flatMap(
  (group) => group.contacts,
);
