# 스택 타워: 스카이라인

Google Play 출시를 위한 HTML5 아케이드 게임 + Capacitor 안드로이드 프로젝트입니다.

## 포함된 구성
- `www/index.html` — 게임 본체 (Web Audio 합성 효과음, 보상형 '광고 보고 이어하기')
  - `showRewardedAdPreview(onReward)` 단일 진입점에서
    - Capacitor 네이티브(Android/iOS) 환경 → `@capacitor-community/admob` 보상형 광고 호출
    - 웹/미리보기 환경 → 기존 3초 미리보기 모달로 자동 폴백
- `android/app/src/main/AndroidManifest.xml` 패치 스크립트 — `scripts/patch-android-manifest.mjs`
  - AdMob App ID(`com.google.android.gms.ads.APPLICATION_ID`) meta-data 와 `INTERNET` / `ACCESS_NETWORK_STATE` / `AD_ID` 권한을 `npx cap add android` 이후 자동 주입 (멱등)
- `app-ads.txt`, `docs/app-ads.txt` — AdMob `app-ads.txt` (`google.com, pub-6289985678557317, DIRECT, f08c47fec0942fa0`)
- `docs/privacy-policy.html` / `docs/index.html` / `privacy-policy.html` — GitHub Pages 무료 호스팅용 개인정보처리방침
- `icon-512.png` — Google Play 스토어 등록용 512×512 PNG 앱 아이콘
- `ci-templates/android-build.yml` — Android Debug APK / 서명된 Release AAB 자동 빌드 워크플로 템플릿
- `STORE_LISTING.md` — Google Play 스토어 등록 문구

## AdMob 설정
공식 AdMob 발급 정보는 아래와 같으며, `www/index.html` 상단의 `ADMOB_CONFIG` 한 곳에서 관리합니다.

| 항목 | 값 |
| --- | --- |
| 게시자 ID | `pub-6289985678557317` |
| AdMob 앱 ID (Android) | `ca-app-pub-6289985678557317~8605894380` |
| 보상형 광고 단위 (`rewarded_continue`) | `ca-app-pub-6289985678557317/6899941370` |
| Google 공식 Android 보상형 테스트 광고 단위 | `ca-app-pub-3940256099942544/5224354917` |

### 테스트 → 출시 전환 방법
`www/index.html` 에서 `ADMOB_CONFIG.USE_PRODUCTION_ADS` 를 찾습니다.

```js
const ADMOB_CONFIG = {
  APP_ID: 'ca-app-pub-6289985678557317~8605894380',
  REWARDED_AD_UNIT_ID: 'ca-app-pub-6289985678557317/6899941370',
  TEST_REWARDED_AD_UNIT_ID: 'ca-app-pub-3940256099942544/5224354917',
  USE_PRODUCTION_ADS: false   // ← 출시용 빌드에서만 true 로 변경
};
```

- `false`(기본값): 항상 Google 공식 **테스트 광고**만 요청합니다. 실제 광고 노출·클릭이 없어 AdMob 계정 제재를 막아 줍니다.
- `true`: 실제 광고 단위 `ca-app-pub-6289985678557317/6899941370` 로 요청합니다. Google Play 출시 직전 빌드에서만 `true` 로 바꾸세요.

### app-ads.txt
- GitHub Pages(`main` / `/docs`) 기준: `https://your2331.github.io/Stack-stick-skyline/app-ads.txt`
- ⚠️ AdMob 크롤러는 **도메인 루트** `https://your2331.github.io/app-ads.txt` 도 찾습니다. `your2331.github.io` 루트는 이 저장소의 `/docs` 가 아니라 별도의 `<사용자명>.github.io` 저장소가 서빙하므로, 커스텀 도메인을 붙이거나 `your2331/your2331.github.io` 저장소의 루트에 같은 `app-ads.txt` 를 두면 크롤링이 확실해집니다.

## Android APK / AAB 빌드 (GitHub Actions)
1. `ci-templates/android-build.yml` 내용을 저장소의 **`.github/workflows/android-build.yml`** 로 등록합니다.
   - GitHub 웹: 저장소 → **Add file → Create new file** → 파일 이름에 `.github/workflows/android-build.yml` 입력 → `ci-templates/android-build.yml` 내용을 붙여넣고 **Commit changes**.
   - (저장소 연결 앱에 `workflows` 권한이 있으면 `.github/workflows/android-build.yml` 로 바로 push 해도 됩니다.)
2. 등록 후 **Actions** 탭 → `Build Android APK & AAB` → **Run workflow** 로 수동 실행하거나, `www/**`·`scripts/**`·`package.json`·`capacitor.config.json` 수정 push 시 자동 실행됩니다.
3. 빌드가 끝나면 **Artifacts** 에서 내려받습니다.
   - `stack-tower-debug-apk` → `app-debug.apk` (기기 설치 테스트용, 항상 생성)
   - `stack-tower-release-aab` → `app-release.aab` (Google Play 업로드용, 서명 Secrets 가 있을 때만 생성)
4. 워크플로 단계: Node 20 / JDK 17 세팅 → `npm install` → `npx cap add android` & `npx cap sync android` → `scripts/patch-android-manifest.mjs` 로 AdMob App ID·권한 주입 → `./gradlew assembleDebug` → 서명 Secrets 가 있으면 `./gradlew bundleRelease`.

### Release AAB 서명 키스토어 Secrets
저장소 **Settings → Secrets and variables → Actions → New repository secret** 에 아래 4개를 등록하세요.

| Secret | 설명 |
| --- | --- |
| `KEYSTORE_BASE64` | `base64 -w0 release.keystore` (macOS: `base64 -i release.keystore`) 결과 문자열 |
| `KEYSTORE_PASSWORD` | 키스토어 비밀번호 |
| `KEY_ALIAS` | 서명 키 별칭 |
| `KEY_PASSWORD` | 서명 키 비밀번호 |

키스토어 생성 예시:
```bash
keytool -genkeypair -v -keystore release.keystore -alias stacktower -keyalg RSA -keysize 2048 -validity 10000
```
4개 Secrets 중 하나라도 없으면 Release AAB 단계는 자동으로 건너뛰고 Debug APK 만 빌드합니다.

## 출시 전 체크리스트
1. GitHub 저장소 `Settings > Pages`에서 Branch `main` / `/docs` 활성화 (또는 유지)
2. `.github/workflows/android-build.yml` 등록 → Actions 탭에서 빌드된 APK/AAB 확인
3. 실제 출시 빌드에서만 `ADMOB_CONFIG.USE_PRODUCTION_ADS = true` 로 변경 후 빌드
4. Google Play Console($25 1회) 비공개 테스트: 신규 개인 계정 기준 테스터 12명 × 14일 연속 참여
