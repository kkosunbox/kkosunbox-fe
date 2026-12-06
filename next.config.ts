import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Next 16: qualities allowlist 미설정 시 quality prop은 75로 강제 다운됨.
  // next/Image 고화질: quality={HIGH_IMAGE_QUALITY} (shared/config/imageQuality.ts, allowlist 필수)
  images: {
    qualities: [75, 90, 100],
  },
  experimental: {
    // dev 장시간 실행 시 Turbopack 캐시가 4GB+까지 불어나는 문제 대응.
    // 하드 상한이 아니라 목표치 — 초과 시 오래된 캐시를 비워 재계산한다.
    turbopackMemoryLimit: 2 * 1024 * 1024 * 1024,
    // Next 16 기본값(true)인 dev 파일시스템 캐시를 끈다. globals.css 변경이 가끔 반영되지 않을 때
    // 그 stale 결과가 .next에 저장돼 dev 재시작으로도 복구되지 않던 문제 대응 — 이제 재시작만으로 복구된다.
    turbopackFileSystemCacheForDev: false,
  },
  async redirects() {
    return [
      {
        // 구 인플루언서 랜딩 경로 — /r/[slug]로 개편. 백엔드가 아직 예전 /ref/ 링크를
        // 내려주고 있을 수 있어 하위호환용으로 유지한다.
        source: "/ref/:slug",
        destination: "/r/:slug",
        permanent: true,
      },
      {
        // 유튜브 채널 프로필 링크 — UTM을 붙여 홈으로 보내 가입 유입 경로(youtube)로 기록한다.
        // 링크 대상이 바뀔 수 있어 영구 리다이렉트로 캐시되지 않게 한다.
        source: "/yt",
        destination: "/?utm_source=youtube&utm_medium=social&utm_content=profile",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
