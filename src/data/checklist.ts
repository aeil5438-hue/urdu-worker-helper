import type { Bi } from '../i18n/strings';

export type ChecklistItem = {
  id: string;
  text: Bi;
};

export type ChecklistGroup = {
  id: string;
  title: Bi;
  /** 단계 설명 */
  caption: Bi;
  items: ChecklistItem[];
};

/** 입국 전 → 입국 직후 → 근무 중 → 퇴사·출국 */
export const CHECKLIST_GROUPS: ChecklistGroup[] = [
  {
    id: 'before',
    title: { ur: 'کوریا آنے سے پہلے', ko: '입국 전' },
    caption: {
      ur: 'ویزا اور کاغذات گھر میں ہی مکمل کر لیں۔',
      ko: '비자와 서류를 출국 전에 미리 확인하세요.',
    },
    items: [
      {
        id: 'passport',
        text: {
          ur: 'پاسپورٹ کی میعاد کم از کم 6 ماہ باقی ہو',
          ko: '여권 유효기간 6개월 이상 남았는지 확인',
        },
      },
      {
        id: 'visa-e9',
        text: {
          ur: 'E-9 ویزا اور اجازت نامہ (고용허가서) کی کاپی',
          ko: 'E-9 비자와 고용허가서 사본 준비',
        },
      },
      {
        id: 'contract-copy',
        text: {
          ur: 'معاہدہ پہلے سے پڑھ لیں اور کاپی رکھیں',
          ko: '근로계약서를 미리 읽고 사본 보관',
        },
      },
      {
        id: 'contact-kr',
        text: {
          ur: 'کمپنی کا پتہ اور رابطہ نمبر لکھ کر رکھیں',
          ko: '사업장 주소·담당자 연락처 메모',
        },
      },
      {
        id: 'insurance-travel',
        text: {
          ur: 'سفر کی بیمہ یا طبی بیمہ کی تصدیق',
          ko: '여행자보험 또는 의료보험 가입 확인',
        },
      },
      {
        id: 'documents',
        text: {
          ur: 'تعلیمی اسناد، تصویریں، صحت کی رپورٹ کی کاپی',
          ko: '학력·경력 서류, 사진, 건강검진 결과 사본',
        },
      },
    ],
  },
  {
    id: 'arrival',
    title: { ur: 'پہنچنے کے بعد', ko: '입국 직후' },
    caption: {
      ur: 'آمد کے 90 دن سب سے اہم ہیں۔',
      ko: '입국 후 90일이 가장 중요합니다.',
    },
    items: [
      {
        id: 'arc-register',
        text: {
          ur: '90 دن کے اندر غیر ملکی رجسٹریشن کروائیں',
          ko: '90일 이내 외국인등록 신청',
        },
      },
      {
        id: 'arc-card',
        text: { ur: 'غیر ملکی رجسٹریشن کارڈ (ARC) وصول کریں', ko: '외국인등록증(ARC) 수령' },
      },
      {
        id: 'health-insurance',
        text: {
          ur: 'صحت بیمہ میں شمولیت کی تصدیق کریں',
          ko: '건강보험 가입 여부 확인',
        },
      },
      {
        id: 'bank',
        text: { ur: 'بینک اکاؤنٹ کھولے (تنخواہ کے لیے)', ko: '급여 수령용 은행 계좌 개설' },
      },
      {
        id: 'phone',
        text: { ur: 'کورین نمبر اور موبائل انٹرنیٹ لگائیں', ko: '한국 휴대폰 번호·데이터 개통' },
      },
      {
        id: 'save-numbers',
        text: {
          ur: '1345، 1350، 1577-0071، 119 نمبر موبائل میں محفوظ کریں',
          ko: '1345·1350·1577-0071·119 번호 저장',
        },
      },
    ],
  },
  {
    id: 'working',
    title: { ur: 'کام کے دوران', ko: '근무 중' },
    caption: {
      ur: 'ہر مہینے تنخواہ اور حقوق چیک کریں۔',
      ko: '매달 임금과 권리를 점검하세요.',
    },
    items: [
      {
        id: 'contract-keep',
        text: { ur: 'معاہدے کی کاپی محفوظ رکھیں', ko: '근로계약서 사본 보관' },
      },
      {
        id: 'payslip',
        text: { ur: 'ہر مہینے پے سلپ لیں اور چیک کریں', ko: '매달 급여명세서 수령·확인' },
      },
      {
        id: 'work-log',
        text: { ur: 'کام کے اوقات روز لکھیں', ko: '출퇴근·연장근로 시간 기록' },
      },
      {
        id: 'safety-training',
        text: { ur: 'حفاظتی تربیت میں شرکت اور سامان وصولی', ko: '안전보건교육 이수·보호구 지급 확인' },
      },
      {
        id: '4-insurance',
        text: {
          ur: 'چار بیمہ (صحت، صنعتی، روزگار، پنشن) کی تصدیق',
          ko: '4대보험(건강·산재·고용·국민연금) 가입 확인',
        },
      },
      {
        id: 'visa-alarm',
        text: {
          ur: 'ویزا کی میعاد ختم ہونے کی تاریخ کا الرٹ لگائیں',
          ko: '체류 만료일 알림 설정',
        },
      },
    ],
  },
  {
    id: 'leaving',
    title: { ur: 'کام ختم ہونے یا واپسی پر', ko: '퇴사·출국 전' },
    caption: {
      ur: 'رقم اور کاغذات مکمل کر کے جائیں۔',
      ko: '정산과 서류를 마무리하세요.',
    },
    items: [
      {
        id: 'severance-check',
        text: { ur: 'ریٹائرمنٹ پے کا حساب اور ادائیگی', ko: '퇴직금 정산·지급 확인' },
      },
      {
        id: 'insurance-loss',
        text: { ur: 'بیمہ کی کمی کی اطلاع کی تصدیق', ko: '4대보험 상실신고 확인' },
      },
      {
        id: 'tax-refund',
        text: { ur: 'ٹیکس واپسی (연말정산) کی درخواست', ko: '연말정산·세금 환급 신청' },
      },
      {
        id: 'visa-end',
        text: { ur: 'اقامت کی آخری تاریخ اور واپسی کی پرواز', ko: '체류 만료일·귀국 항공권 확인' },
      },
      {
        id: 'papers',
        text: { ur: 'تمام کاغذات کی کاپی موبائل میں رکھیں', ko: '모든 서류 사본을 휴대폰에 보관' },
      },
    ],
  },
];

export const TOTAL_CHECKLIST_COUNT = CHECKLIST_GROUPS.reduce(
  (sum, group) => sum + group.items.length,
  0,
);
