// Expo Config Plugin — "잠금 해제 시 자동 열기" (v1.1.0)
// prebuild 때 android 프로젝트에 네이티브 코드(서비스·리시버·모듈)를 복사하고
// AndroidManifest 와 MainApplication.kt 에 등록한다.
// 권한(uses-permission)은 app.json 의 android.permissions 에서 관리한다.
const { withAndroidManifest, withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

const SRC_DIR = path.join(__dirname, 'autoopen-src');
const KT_FILES = [
  'AutoOpenPrefs.kt',
  'AutoOpenLauncher.kt',
  'UnlockAutoOpenService.kt',
  'UnlockAutoOpenBootReceiver.kt',
  'WoodMemoAutoOpenModule.kt',
  'WoodMemoAutoOpenPackage.kt',
];

const SERVICE_NAME = '.autoopen.UnlockAutoOpenService';
const BOOT_RECEIVER_NAME = '.autoopen.UnlockAutoOpenBootReceiver';

function withAutoOpenManifest(config) {
  return withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults;
    const app = manifest.manifest.application && manifest.manifest.application[0];
    if (!app) throw new Error('withAutoOpenOnUnlock: <application> not found in AndroidManifest.xml');

    // v1.3.2: 안드로이드 자동 백업 끄기 — 메모(localStorage)가 클라우드 백업·기기 이전으로 새지 않게 한다.
    // prebuild 기본값(true)이 남지 않도록 여기서 최종 강제하고, 충돌하는 백업 규칙 속성도 제거한다.
    app.$ = app.$ || {};
    app.$['android:allowBackup'] = 'false';
    delete app.$['android:dataExtractionRules'];
    delete app.$['android:fullBackupContent'];

    app.service = app.service || [];
    if (!app.service.some((s) => s.$ && s.$['android:name'] === SERVICE_NAME)) {
      app.service.push({
        $: {
          'android:name': SERVICE_NAME,
          'android:exported': 'false',
          'android:foregroundServiceType': 'specialUse',
        },
        property: [
          {
            $: {
              'android:name': 'android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE',
              'android:value': '잠금 해제 시 사용자가 켠 메모 앱을 자동으로 여는 기능',
            },
          },
        ],
      });
    }

    app.receiver = app.receiver || [];
    if (!app.receiver.some((r) => r.$ && r.$['android:name'] === BOOT_RECEIVER_NAME)) {
      app.receiver.push({
        $: {
          'android:name': BOOT_RECEIVER_NAME,
          'android:enabled': 'true',
          'android:exported': 'false',
        },
        'intent-filter': [
          {
            action: [
              { $: { 'android:name': 'android.intent.action.BOOT_COMPLETED' } },
              { $: { 'android:name': 'android.intent.action.MY_PACKAGE_REPLACED' } },
            ],
          },
        ],
      });
    }
    return cfg;
  });
}

// v1.3.3: MainActivity.kt 에 화면 표시 여부(isActivityVisible)를 추가한다.
// AutoOpenLauncher 가 이미 화면에 보이는지 판정할 때 쓴다(prebuild 로 android 가 다시 만들어져도 유지).
function patchMainActivity(src) {
  let out = src;
  if (!out.includes('isActivityVisible')) {
    const classAnchor = /(class MainActivity\s*:\s*ReactActivity\(\)\s*\{\n)/;
    if (classAnchor.test(out)) {
      out = out.replace(
        classAnchor,
        `$1\n  override fun onResume() {\n    super.onResume()\n    isActivityVisible = true\n  }\n\n  override fun onPause() {\n    isActivityVisible = false\n    super.onPause()\n  }\n`
      );
    }
    if (!out.includes('companion object')) {
      const idx = out.lastIndexOf('}');
      if (idx >= 0) {
        const companion = `\n  companion object {\n    /** 현재 우드 메모 화면이 화면에 보이고 있는지. 자동 열기 중복 실행 판정에 쓴다 (v1.3.3). */\n    @Volatile\n    var isActivityVisible: Boolean = false\n  }\n`;
        out = out.slice(0, idx) + companion + out.slice(idx);
      }
    }
  }
  return out;
}

function withAutoOpenSources(config) {
  return withDangerousMod(config, [
    'android',
    async (cfg) => {
      const pkg = (cfg.android && cfg.android.package) || 'com.kongbomin.woodmemo';
      const projectRoot = cfg.modRequest.platformProjectRoot; // .../android
      const pkgParts = pkg.split('.');
      const pkgDir = path.join(projectRoot, 'app', 'src', 'main', 'java', ...pkgParts);
      const autoOpenDir = path.join(pkgDir, 'autoopen');
      fs.mkdirSync(autoOpenDir, { recursive: true });
      for (const name of KT_FILES) {
        fs.copyFileSync(path.join(SRC_DIR, name), path.join(autoOpenDir, name));
      }

      // MainActivity.kt 에 isActivityVisible (onResume/onPause) 추가
      const mainActivity = path.join(pkgDir, 'MainActivity.kt');
      try {
        const ma = fs.readFileSync(mainActivity, 'utf8');
        const patched = patchMainActivity(ma);
        if (patched !== ma) fs.writeFileSync(mainActivity, patched);
      } catch (e) {
        throw new Error('withAutoOpenOnUnlock: could not patch MainActivity.kt: ' + (e && e.message ? e.message : e));
      }

      // MainApplication.kt 에 네이티브 패키지 등록
      const mainApp = path.join(pkgDir, 'MainApplication.kt');
      let src = fs.readFileSync(mainApp, 'utf8');
      const importLine = `import ${pkg}.autoopen.WoodMemoAutoOpenPackage`;
      if (!src.includes(importLine)) {
        if (/^package [^\n]+\n/.test(src)) {
          src = src.replace(/^(package [^\n]+\n)/m, `$1\n${importLine}\n`);
        } else {
          src = `${importLine}\n${src}`;
        }
      }
      if (!src.includes('packages.add(WoodMemoAutoOpenPackage())')) {
        const anchor = /(val packages = PackageList\(this\)\.packages\n)/;
        if (!anchor.test(src)) {
          throw new Error('withAutoOpenOnUnlock: could not find PackageList anchor in MainApplication.kt');
        }
        src = src.replace(anchor, `$1            packages.add(WoodMemoAutoOpenPackage())\n`);
      }
      fs.writeFileSync(mainApp, src);
      return cfg;
    },
  ]);
}

module.exports = function withAutoOpenOnUnlock(config) {
  config = withAutoOpenManifest(config);
  config = withAutoOpenSources(config);
  return config;
};
module.exports.patchMainActivity = patchMainActivity;
