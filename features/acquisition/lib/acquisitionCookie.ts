/**
 * 가입 유입 경로(어트리뷰션) 캡처.
 *
 * 비로그인 사용자가 페이지에 처음 진입(문서 요청)할 때 proxy가 UTM 파라미터와 외부 referrer를
 * 쿠키에 저장하고, 가입 서버 액션이 그 쿠키를 읽어 백엔드에 전달한다.
 * 채널 분류(네이버 검색·구글 검색·인스타 등)는 백엔드가 utm_source·referrer로 수행한다.
 *
 * 저장 정책 (last non-direct touch):
 *  - UTM 또는 외부 referrer가 있으면 기존 값을 덮어쓴다.
 *  - 둘 다 없으면 기존 값이 없을 때만 랜딩 경로를 direct로 남긴다.
 *  - 자사 도메인·소셜 로그인·결제·본인인증 도메인에서 돌아온 referrer는 유입으로 보지 않는다.
 */
export const ACQUISITION_COOKIE = "ggosoon-acq";

/** 어트리뷰션 윈도우 — 마지막 유입 후 30일 동안 유지한다. */
export const ACQUISITION_MAX_AGE_SEC = 60 * 60 * 24 * 30;

export interface Acquisition {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  referrer?: string;
  landingPath?: string;
}

const UTM_PARAMS = [
  ["utm_source", "utmSource"],
  ["utm_medium", "utmMedium"],
  ["utm_campaign", "utmCampaign"],
  ["utm_content", "utmContent"],
  ["utm_term", "utmTerm"],
] as const;

const UTM_MAX_LENGTH = 200;
const URL_MAX_LENGTH = 500;

/** 외부 유입으로 보지 않는 referrer 도메인 (자사·소셜 로그인·결제·본인인증). */
const IGNORED_REFERRER_HOSTS = [
  "kkosunbox.com",
  "accounts.google.com",
  "nid.naver.com",
  "kauth.kakao.com",
  "accounts.kakao.com",
  "logins.daum.net",
  "tosspayments.com",
  "toss.im",
  "pay.naver.com",
  "kakaopay.com",
  "nicepay.co.kr",
  "inicis.com",
  "kcp.co.kr",
  "danal.co.kr",
  "portone.io",
  "iamport.kr",
];

function clip(value: string | null | undefined, max: number): string | undefined {
  const trimmed = value?.trim().slice(0, max);
  return trimmed || undefined;
}

function isIgnoredHost(host: string, ownHost: string): boolean {
  if (host === ownHost) return true;
  return IGNORED_REFERRER_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
}

/** 외부 사이트 referrer만 남긴다. 자사·인증·결제 도메인이면 undefined. */
function toExternalReferrer(referer: string | null, ownHost: string): string | undefined {
  if (!referer) return undefined;
  try {
    const url = new URL(referer);
    if (!/^https?:$/.test(url.protocol)) return undefined;
    if (isIgnoredHost(url.hostname.toLowerCase(), ownHost)) return undefined;
    return clip(url.toString(), URL_MAX_LENGTH);
  } catch {
    return undefined;
  }
}

function readUtm(searchParams: URLSearchParams): Partial<Acquisition> {
  const utm: Partial<Acquisition> = {};
  for (const [param, key] of UTM_PARAMS) {
    const value = clip(searchParams.get(param), UTM_MAX_LENGTH);
    if (value) utm[key] = value;
  }
  return utm;
}

/**
 * 문서 요청의 유입 정보(UTM·외부 referrer·랜딩 경로)를 읽는다.
 * hasSignal은 UTM(utm_source) 또는 외부 referrer가 있는지 여부다.
 */
export function readLandingAcquisition(params: {
  url: URL;
  referer: string | null;
}): { acquisition: Acquisition; hasSignal: boolean } {
  const { url, referer } = params;
  const utm = readUtm(url.searchParams);
  const referrer = toExternalReferrer(referer, url.hostname.toLowerCase());
  const hasSignal = Boolean(utm.utmSource) || Boolean(referrer);
  return {
    acquisition: {
      ...(hasSignal ? utm : {}),
      ...(referrer ? { referrer } : {}),
      landingPath: clip(url.pathname, URL_MAX_LENGTH),
    },
    hasSignal,
  };
}

/**
 * 문서 요청에서 저장할 유입 정보를 만든다. 쿠키를 갱신할 필요가 없으면 null.
 */
export function resolveAcquisitionToStore(params: {
  url: URL;
  referer: string | null;
  hasStoredAcquisition: boolean;
}): Acquisition | null {
  const { acquisition, hasSignal } = readLandingAcquisition(params);
  if (!hasSignal && params.hasStoredAcquisition) return null;
  return acquisition;
}

/** 쿠키 값을 파싱한다. 형식이 깨졌으면 null. */
export function parseAcquisition(raw: string | undefined): Acquisition | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const source = parsed as Record<string, unknown>;
    const result: Acquisition = {};
    const keys: (keyof Acquisition)[] = [
      ...UTM_PARAMS.map(([, key]) => key),
      "referrer",
      "landingPath",
    ];
    for (const key of keys) {
      const value = source[key];
      if (typeof value === "string" && value) result[key] = value.slice(0, URL_MAX_LENGTH);
    }
    return result;
  } catch {
    return null;
  }
}
