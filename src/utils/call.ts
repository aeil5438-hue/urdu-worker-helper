import { Alert, Linking } from 'react-native';

export type CallLabels = {
  title: string;
  body: string;
  cancel: string;
  confirm: string;
  failure: string;
};

/** 확인 창을 띄운 뒤 전화 앱으로 연결합니다. */
export function placeCall(number: string, labels: CallLabels) {
  Alert.alert(labels.title, labels.body, [
    { text: labels.cancel, style: 'cancel' },
    {
      text: labels.confirm,
      onPress: () => {
        const url = `tel:${number.replace(/[^0-9+]/g, '')}`;
        Linking.openURL(url).catch(() => {
          Alert.alert('', labels.failure);
        });
      },
    },
  ]);
}
