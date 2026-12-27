# 스택 타워: 스카이라인 — Google Play 출시 가이드

## 1. 스토어 등록 문구 (복사해서 사용)

- **앱 이름 (30자 이내)**: `스택 타워: 스카이라인`
- **간단한 설명 (80자 이내)**: `한 번의 탭으로 블록을 쌓아 올려 도심에서 우주까지 돌파하는 아케이드 게임`
- **자세한 설명**:
  > 타이밍에 맞춰 화면을 탭해 블록을 쌓아 올리는 원터치 아케이드 게임입니다.
  >
  > - **정확할수록 올라가는 쾌감**: 연속으로 완벽하게 맞추면 퍼펙트 콤보와 함께 효과음이 화음처럼 올라가요.
  > - **높이에 따라 바뀌는 하늘**: 도심 상공에서 노을 구름층, 보랏빛 상공, 별빛 성층권, 우주 궤도까지 올라가 보세요.
  > - **기록 자동 저장**: 최고 기록, 최대 콤보, 플레이 횟수가 기기에 저장됩니다.
  > - **광고 보고 이어하기**: 아쉽게 놓쳤을 때 한 판에 한 번 이어서 도전할 수 있어요.

## 2. 포함된 파일

- `www/index.html` — 최신 게임 화면 (`showRewardedAdPreview` 함수 내부만 실제 AdMob RewardedAd 호출로 교체)
- `icon-512.png` — Google Play 등록용 512×512 PNG 앱 아이콘
- `icon.png` — 원본 고해상도 아이콘
- `package.json` & `capacitor.config.json` — Android(AAB) 패키징용 Capacitor 설정
- `privacy-policy.html` — 무료 정적 호스팅(GitHub Pages 등)에 올릴 개인정보처리방침 초안

## 3. 안드로이드 앱(AAB) 빌드 순서 (PC / Mac)

```bash
npm install
npx cap add android
npx cap sync android
npx cap open android
```

Android Studio가 열리면:
1. `Build > Generate Signed Bundle / APK... > Android App Bundle` 선택
2. 서명 키스토어(.jks) 생성 후 **Release** 빌드 → `.aab` 파일 생성
3. Google Play Console (`$25` 1회) > **비공개 테스트**에 AAB 업로드
4. 신규 개인 계정 기준 **테스터 12명 × 14일 연속 참여** 후 프로덕션 출시 신청
5. 출시 전 `privacy-policy.html` 안의 이메일 주소를 본인 공개 이메일로 바꾸고, GitHub Pages 등에 올려 URL을 콘솔에 등록
