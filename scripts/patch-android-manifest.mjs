#!/usr/bin/env node
/**
 * AndroidManifest.xml 에 AdMob App ID 와 광고 관련 권한을 자동으로 주입합니다. (멱등)
 *
 * 사용법:
 *   node scripts/patch-android-manifest.mjs [AndroidManifest.xml 경로]
 *   (경로 생략 시 android/app/src/main/AndroidManifest.xml)
 *
 * 환경변수:
 *   ADMOB_APP_ID — 기본값 ca-app-pub-6289985678557317~8605894380
 *
 * 주입 항목:
 *   - <uses-permission android:name="android.permission.INTERNET" />
 *   - <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
 *   - <uses-permission android:name="com.google.android.gms.permission.AD_ID" />
 *   - <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="..." />
 */
import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_ADMOB_APP_ID = 'ca-app-pub-6289985678557317~8605894380';
const admobAppId = process.env.ADMOB_APP_ID || DEFAULT_ADMOB_APP_ID;
const manifestPath = process.argv[2] || path.join('android', 'app', 'src', 'main', 'AndroidManifest.xml');

if (!fs.existsSync(manifestPath)) {
  console.error(`[patch-android-manifest] AndroidManifest.xml 을 찾을 수 없습니다: ${manifestPath}`);
  console.error('먼저 `npx cap add android` 를 실행하세요.');
  process.exit(1);
}

let xml = fs.readFileSync(manifestPath, 'utf8');
const changes = [];

// 1) 필수 권한 (이미 있으면 건너뜀)
const permissions = [
  'android.permission.INTERNET',
  'android.permission.ACCESS_NETWORK_STATE',
  'com.google.android.gms.permission.AD_ID',
];
const manifestMatch = xml.match(/<manifest\b[^>]*>/);
if (!manifestMatch) {
  console.error('[patch-android-manifest] <manifest> 태그를 찾을 수 없습니다.');
  process.exit(1);
}
const missingPermissions = permissions.filter(
  (perm) => !new RegExp(`<uses-permission\\b[^>]*android:name=["']${perm.replace(/\./g, '\\.')}["']`).test(xml),
);
if (missingPermissions.length > 0) {
  const insertLines = missingPermissions
    .map((perm) => `    <uses-permission android:name="${perm}" />`)
    .join('\n');
  xml = xml.replace(manifestMatch[0], `${manifestMatch[0]}\n${insertLines}`);
  changes.push(`권한 추가: ${missingPermissions.join(', ')}`);
}

// 2) AdMob App ID meta-data (값이 다르면 교체, 없으면 </application> 앞에 삽입)
const metaDataTag = `        <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="${admobAppId}" />`;
const metaDataRegex = /[ \t]*<meta-data\b[^>]*android:name=["']com\.google\.android\.gms\.ads\.APPLICATION_ID["'][^>]*\/?>(?:<\/meta-data>)?/;
if (metaDataRegex.test(xml)) {
  const existing = xml.match(metaDataRegex)[0];
  if (!existing.includes(`android:value="${admobAppId}"`)) {
    xml = xml.replace(metaDataRegex, metaDataTag);
    changes.push(`AdMob APPLICATION_ID 값 갱신: ${admobAppId}`);
  }
} else if (/<\/application>/.test(xml)) {
  xml = xml.replace(/<\/application>/, `${metaDataTag}\n    </application>`);
  changes.push(`AdMob APPLICATION_ID meta-data 추가: ${admobAppId}`);
} else {
  console.error('[patch-android-manifest] </application> 태그를 찾을 수 없습니다.');
  process.exit(1);
}

if (changes.length === 0) {
  console.log(`[patch-android-manifest] 변경 없음 (이미 반영됨): ${manifestPath}`);
} else {
  fs.writeFileSync(manifestPath, xml, 'utf8');
  console.log(`[patch-android-manifest] ${manifestPath} 업데이트 완료`);
  for (const c of changes) console.log(`  - ${c}`);
}
