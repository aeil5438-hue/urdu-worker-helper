// Expo 동반 네이티브 모듈 링크 확인 스크립트 (v1.2.0 크래시 재발 방지)
//
// 2026-12-19 v1.0.0·v1.1.0 크래시 원인:
//   package-lock.json 이 expo-asset/expo-constants/expo-file-system/expo-font/expo-keep-awake 를
//   node_modules/expo/node_modules/ 아래에 중첩으로 설치했고, expo-modules-autolinking 은
//   프로젝트 루트의 node_modules/*/expo-module.config.json 만 스캔하기 때문에 이 모듈들이
//   Android APK 에 전혀 링크되지 않았다. 시작 시 Expo.fx → expo-asset →
//   requireNativeModule('ExpoAsset') 이 "Cannot find native module 'ExpoAsset'" 로 던져
//   스플래시 직후 앱이 종료됐다.
//
// 이 스크립트는 세 가지를 확인하고, 하나라도 어긋나면 빌드(설치 후 단계)를 실패시킨다.
//   1) 다섯 모듈이 루트 node_modules/<name>/expo-module.config.json 으로 hoist 되어 있는지
//   2) package.json dependencies 에 직접 명시되어 있는지
//   3) expo-modules-autolinking resolve 결과에 다섯 모듈이 모두 들어 있는지
// 사용: node scripts/check-expo-modules.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const REQUIRED = [
  'expo-asset',
  'expo-constants',
  'expo-file-system',
  'expo-font',
  'expo-keep-awake',
];

const problems = [];

// 1) 루트 node_modules 에 config 파일이 있는지
for (const name of REQUIRED) {
  const cfg = path.join(root, 'node_modules', name, 'expo-module.config.json');
  if (!fs.existsSync(cfg)) {
    problems.push(`루트 node_modules/${name}/expo-module.config.json 없음 (중첩 설치 되었거나 미설치)`);
  }
}

// 2) package.json dependencies 에 직접 명시되어 있는지
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
for (const name of REQUIRED) {
  if (!pkg.dependencies || !pkg.dependencies[name]) {
    problems.push(`package.json dependencies 에 ${name} 없음 (루트로 hoist 되도록 직접 명시 필요)`);
  }
}

// 3) expo-modules-autolinking resolve 결과에 모두 있는지
try {
  const cli = path.join(root, 'node_modules', 'expo-modules-autolinking', 'bin', 'expo-modules-autolinking.js');
  const out = execFileSync(process.execPath, [cli, 'resolve', '--platform', 'android'], {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    maxBuffer: 16 * 1024 * 1024,
  });
  const clean = out.replace(/\u001b\[[0-9;]*m/g, '');
  for (const name of REQUIRED) {
    if (!new RegExp(`packageName:\\s*'${name}'`).test(clean)) {
      problems.push(`expo-modules-autolinking resolve 결과에 ${name} 누락`);
    }
  }
} catch (err) {
  problems.push(`expo-modules-autolinking resolve 실행 실패: ${err && err.message ? err.message : err}`);
}

if (problems.length > 0) {
  console.error('[check-expo-modules] Expo 네이티브 모듈 링크 문제 발견:');
  for (const p of problems) console.error('  - ' + p);
  console.error('  → package.json dependencies 와 package-lock.json 을 확인하고 클린 설치(npm install) 후 다시 빌드하세요.');
  process.exit(1);
}

console.log('[check-expo-modules] OK — expo-asset/constants/file-system/font/keep-awake 가 루트에 hoist 되어 autolinking 에 포함됨');
