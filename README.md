# 스택 타워: 스카이라인

Google Play 출시를 위한 HTML5 아케이드 게임 + Capacitor 안드로이드 프로젝트입니다.

## 포함된 구성
- `www/index.html` — 게임 본체 (보상형 '광고 보고 이어하기' 미리보기 포함, `showRewardedAdPreview` 내부를 AdMob SDK 호출로 교체)
- `docs/privacy-policy.html` / `docs/index.html` — GitHub Pages 무료 호스팅용 개인정보처리방침
- `icon-512.png` — Google Play 스토어 등록용 512×512 PNG 앱 아이콘
- `.github/workflows/android-build.yml` — Android Debug APK / Release AAB 자동 빌드 워크플로
- `STORE_LISTING.md` — Google Play 스토어 등록 문구

## 출시 전 체크리스트
1. `docs/privacy-policy.html`의 공개 이메일 주소 교체
2. GitHub 저장소 `Settings > Pages`에서 Branch `main` / `/docs`로 활성화
3. GitHub `Actions` 탭에서 빌드된 APK/AAB 확인 (정식 출시용은 Keystore 서명 후 업로드)
4. Google Play Console($25 1회) 비공개 테스트: 신규 개인 계정 기준 테스터 12명 × 14일 연속 참여
