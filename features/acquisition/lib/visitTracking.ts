import type { Acquisition } from "./acquisitionCookie";

/**
 * 비회원 방문 기록.
 *
 * proxy가 비로그인 사용자의 문서 요청마다 판단해, "새 방문"이면 백엔드(`POST /v1/visits`)에 1건 보낸다.
 *  - 방문자 쿠키(1년): 순 방문자 수 집계용 UUID.
 *  - 방문 세션 쿠키(30분, 요청마다 연장): 세션이 끊긴 뒤 다시 오거나,
 *    세션 중이라도 새 UTM·외부 referrer로 들어오면 새 방문으로 본다 (GA 세션 기준과 유사).
 * 채널 분류와 봇 User-Agent 제외는 백엔드가 수행한다.
 */
export const VISITOR_COOKIE = "ggosoon-vid";
export const VISITOR_MAX_AGE_SEC = 60 * 60 * 24 * 365;

export const VISIT_SESSION_COOKIE = "ggosoon-vs";
export const VISIT_SESSION_MAX_AGE_SEC = 60 * 30;

const VISIT_REQUEST_TIMEOUT_MS = 3000;

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** 저장된 방문자 ID가 유효하면 그대로, 아니면 새로 발급한다. */
export function resolveVisitorId(stored: string | undefined): { visitorId: string; isNew: boolean } {
  if (stored && UUID_PATTERN.test(stored)) return { visitorId: stored, isNew: false };
  return { visitorId: crypto.randomUUID(), isNew: true };
}

const DIRECT_SESSION_KEY = "direct";

/**
 * 유입 신호(UTM·referrer 도메인) 식별 키. 세션 쿠키 값으로 저장해,
 * 같은 UTM 링크를 새로고침한 경우는 새 방문으로 세지 않는다.
 */
export function visitSessionKey(acquisition: Acquisition, hasSignal: boolean): string {
  if (!hasSignal) return DIRECT_SESSION_KEY;
  let referrerHost = "";
  try {
    referrerHost = acquisition.referrer ? new URL(acquisition.referrer).hostname : "";
  } catch {
    referrerHost = "";
  }
  return [
    acquisition.utmSource,
    acquisition.utmMedium,
    acquisition.utmCampaign,
    acquisition.utmContent,
    referrerHost,
  ]
    .map((v) => v ?? "")
    .join("|")
    .slice(0, 500);
}

/**
 * 새 방문으로 기록할지 판단한다.
 * 세션이 없거나, 세션 중 다른 유입 신호(새 UTM·다른 외부 사이트)로 들어온 경우 새 방문이다.
 */
export function isNewVisit(params: {
  storedSessionKey: string | undefined;
  sessionKey: string;
  hasSignal: boolean;
}): boolean {
  if (!params.storedSessionKey) return true;
  return params.hasSignal && params.sessionKey !== params.storedSessionKey;
}

/** 방문 1건을 백엔드에 보낸다. 실패는 무시한다 (통계 누락이 페이지 응답을 막지 않도록). */
export async function sendVisit(params: {
  apiUrl: string;
  visitorId: string;
  acquisition: Acquisition;
  userAgent: string | null;
}): Promise<void> {
  try {
    await fetch(`${params.apiUrl}/v1/visits`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...params.acquisition,
        visitorId: params.visitorId,
        ...(params.userAgent ? { userAgent: params.userAgent } : {}),
      }),
      signal: AbortSignal.timeout(VISIT_REQUEST_TIMEOUT_MS),
    });
  } catch {
    // 방문 통계는 best-effort.
  }
}
