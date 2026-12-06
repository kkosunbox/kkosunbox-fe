import { NextRequest, NextResponse, type NextFetchEvent } from "next/server";
import { COOKIE_NAME } from "@/features/auth/lib/constants";
import {
  INVITE_CODE_COOKIE,
  INVITE_CODE_MAX_AGE_SEC,
  INVITE_SLUG_COOKIE,
  isValidInviteCode,
} from "@/features/referral/lib";
import { PRODUCTION_HOST } from "@/shared/lib/seo";
import {
  ACQUISITION_COOKIE,
  ACQUISITION_MAX_AGE_SEC,
  VISITOR_COOKIE,
  VISITOR_MAX_AGE_SEC,
  VISIT_SESSION_COOKIE,
  VISIT_SESSION_MAX_AGE_SEC,
  isNewVisit,
  readLandingAcquisition,
  resolveVisitorId,
  sendVisit,
  visitSessionKey,
} from "@/features/acquisition/lib";
import { env } from "@/shared/config/env";

/** 로그인 없이 접근 불가한 라우트 */
const PROTECTED = ["/mypage", "/order"];

/**
 * 개발 전용 라우트 — 정식 프로덕션 도메인에서만 홈으로 리다이렉트한다.
 * `/test`는 디자인 시스템 패널과 Toss 결제위젯 데모(`/test/toss`)를 포함한다.
 * noindex 메타(app/(main)/test/layout.tsx)만으로는 색인만 막힐 뿐 URL 직접 접근은 열려 있어,
 * 실사용자가 커머스 도메인에서 결제 테스트 화면에 도달할 수 있었다.
 *
 * 정식 프로덕션 도메인은 검색 canonical과 동일한 www 호스트를 사용한다.
 * localhost·dev.kkosunbox.com·preview 에서는 그대로 열려 있어 디자인 확인에 지장이 없다.
 */
const DEV_ONLY_ROUTES = ["/test"];

/** 이미 로그인 상태에서 접근 시 홈으로 보낼 라우트 */
const AUTH_ONLY = new Set(["/login", "/register"]);
const SOCIAL_REGISTER_ROUTE = "/register/social";

export function proxy(request: NextRequest, event: NextFetchEvent) {
  const response = routeRequest(request);
  trackGuestTraffic(request, response, event);
  return response;
}

const TRACKING_COOKIE_OPTS = {
  path: "/",
  sameSite: "lax" as const,
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
};

/**
 * 비로그인 사용자의 유입 추적.
 *  1. 가입 유입 경로(UTM·외부 referrer) 쿠키 저장 — 가입 시 서버 액션이 읽어 회원에 기록한다.
 *  2. 비회원 방문 기록 — 새 방문이면 백엔드에 1건 보낸다 (리다이렉트 응답은 최종 요청에서 센다).
 * 문서 요청만 대상이다. RSC·prefetch 등 클라이언트 내비게이션은 세션 쿠키만 연장한다.
 * 상세 정책: `features/acquisition/lib/acquisitionCookie.ts`, `visitTracking.ts`
 */
function trackGuestTraffic(request: NextRequest, response: NextResponse, event: NextFetchEvent) {
  if (request.method !== "GET" || request.cookies.has(COOKIE_NAME)) return;
  if (!isDocumentRequest(request)) {
    const storedSessionKey = request.cookies.get(VISIT_SESSION_COOKIE)?.value;
    if (storedSessionKey) setVisitSessionCookie(response, storedSessionKey);
    return;
  }

  const { acquisition, hasSignal } = readLandingAcquisition({
    url: request.nextUrl,
    referer: request.headers.get("referer"),
  });
  if (hasSignal || !request.cookies.has(ACQUISITION_COOKIE)) {
    response.cookies.set(ACQUISITION_COOKIE, JSON.stringify(acquisition), {
      ...TRACKING_COOKIE_OPTS,
      maxAge: ACQUISITION_MAX_AGE_SEC,
    });
  }

  if (isRedirect(response)) return;
  recordVisitIfNew({ request, response, event, acquisition, hasSignal });
}

function recordVisitIfNew(params: {
  request: NextRequest;
  response: NextResponse;
  event: NextFetchEvent;
  acquisition: ReturnType<typeof readLandingAcquisition>["acquisition"];
  hasSignal: boolean;
}) {
  const { request, response, event, acquisition, hasSignal } = params;
  const storedSessionKey = request.cookies.get(VISIT_SESSION_COOKIE)?.value;
  const sessionKey = visitSessionKey(acquisition, hasSignal);
  setVisitSessionCookie(response, hasSignal ? sessionKey : (storedSessionKey ?? sessionKey));
  if (!isNewVisit({ storedSessionKey, sessionKey, hasSignal })) return;

  const { visitorId, isNew } = resolveVisitorId(request.cookies.get(VISITOR_COOKIE)?.value);
  if (isNew) {
    response.cookies.set(VISITOR_COOKIE, visitorId, { ...TRACKING_COOKIE_OPTS, maxAge: VISITOR_MAX_AGE_SEC });
  }
  event.waitUntil(
    sendVisit({
      apiUrl: env.apiUrl,
      visitorId,
      acquisition,
      userAgent: request.headers.get("user-agent"),
    }),
  );
}

function setVisitSessionCookie(response: NextResponse, sessionKey: string) {
  response.cookies.set(VISIT_SESSION_COOKIE, sessionKey, {
    ...TRACKING_COOKIE_OPTS,
    maxAge: VISIT_SESSION_MAX_AGE_SEC,
  });
}

function isDocumentRequest(request: NextRequest): boolean {
  const purpose = request.headers.get("sec-purpose") ?? request.headers.get("purpose") ?? "";
  if (purpose.includes("prefetch")) return false;
  const fetchDest = request.headers.get("sec-fetch-dest");
  if (fetchDest) return fetchDest === "document";
  return (request.headers.get("accept") ?? "").includes("text/html") && !request.headers.has("rsc");
}

function isRedirect(response: NextResponse): boolean {
  return response.status >= 300 && response.status < 400;
}

function routeRequest(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const isProductionHost = request.nextUrl.hostname === PRODUCTION_HOST;
  const token = request.cookies.get(COOKIE_NAME)?.value;
  const authed = Boolean(token);
  const ref = request.nextUrl.searchParams.get("r");

  // 로그인 사용자는 이미 가입이 끝났으므로 새 초대코드를 포착하지 않는다.
  // `/r/{slug}` 랜딩은 여기서 보내지 않는다 — 계정 추천인과 같은 초대 링크면 랜딩을 보여줘야 하는데,
  // 추천인은 유저 조회가 필요해 proxy에서 판단할 수 없다. 랜딩 페이지가 서버에서 비교해 홈으로 보낸다.
  if (authed && ref) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url);
  }

  // 레퍼럴 캡처 — 인증 가드보다 먼저 처리한다.
  // `?r=CODE`로 진입하면 코드를 쿠키에 저장하고 r을 제거한 깨끗한 URL로 보낸다.
  // 인증과 독립된 non-httpOnly 쿠키이므로 로그인/로그아웃에도 유지되고,
  // 비로그인 상태로 보호 라우트에 진입해도 이 리다이렉트 후 followup 요청에서 로그인 가드가 적용된다.
  if (ref) {
    const url = request.nextUrl.clone();
    url.searchParams.delete("r");
    const res = NextResponse.redirect(url);

    const code = ref.trim();
    if (isValidInviteCode(code)) {
      res.cookies.set(INVITE_CODE_COOKIE, code, {
        path: "/",
        maxAge: INVITE_CODE_MAX_AGE_SEC,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        // httpOnly 미지정 → 레퍼럴 랜딩 Provider와 가입 흐름이 동일한 어트리뷰션을 유지
      });

      // 새 초대 링크는 이전 초대를 대체한다 — 이전 slug 쿠키를 함께 정리한다.
      //
      // 남겨두면 `resolveReferralContext`가 slug를 코드보다 우선해(방금 클릭한 링크가 아니라
      // 예전 랜딩 기준으로) 맥락을 만들고, `ReferralProvider`가 그 slug의 예전 코드를 다시 써서
      // 방금 저장한 코드를 되돌린다. 코드는 서버가 제대로 저장하는데도 `?r=` 링크의 초대가
      // 통째로 유실되던 버그다(2026-09-08 조사 "재현 확정 2").
      //
      // 같은 초대를 가리키는 링크(코드가 기존 쿠키와 동일)라면 지우지 않는다 — 인플루언서
      // 이름·프로필 이미지는 slug 경로에서만 나오므로 개인화를 잃을 이유가 없다.
      // 기존 코드 쿠키는 slug 랜딩에서 그 slug의 코드로 심어지므로 비교 기준이 된다.
      const previousCode = request.cookies.get(INVITE_CODE_COOKIE)?.value;
      const isSameInvite = previousCode?.toLowerCase() === code.toLowerCase();
      if (request.cookies.has(INVITE_SLUG_COOKIE) && !isSameInvite) {
        res.cookies.set(INVITE_SLUG_COOKIE, "", { path: "/", maxAge: 0 });
      }
    }
    return res;
  }

  if (isProductionHost && DEV_ONLY_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`))) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (PROTECTED.some((r) => pathname.startsWith(r)) && !authed) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    const returnTo = `${pathname}${request.nextUrl.search}`;
    url.searchParams.set("next", returnTo);
    return NextResponse.redirect(url);
  }

  if (pathname === SOCIAL_REGISTER_ROUTE && !authed) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (AUTH_ONLY.has(pathname) && authed) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.searchParams.delete("next");
    return NextResponse.redirect(url);
  }

  // `/r/{slug}` 랜딩 slug를 요청 헤더로 전달한다. `(main)/layout.tsx`는 이 헤더를 읽어
  // `resolveReferralContext`에 landingSlug로 넘긴다 — 페이지가 별도로 같은 계산을 다시 하며
  // 중첩 ReferralProvider를 만들면, 두 Provider의 쿠키 기록 effect가 마운트 순서(자식→부모)로
  // 경합해 상위(레이아웃) Provider가 기존 쿠키 값으로 덮어써버린다(예: test 방문 후 kkosun 방문 시
  // ggosoon-ref-slug가 kkosun으로 갱신되지 않고 test로 남는 문제, 2026-09-07).
  const requestHeaders = new Headers(request.headers);
  const slugMatch = pathname.match(/^\/r\/([^/]+)\/?$/);
  if (slugMatch) {
    requestHeaders.set("x-referral-slug", slugMatch[1]);
  }
  const response = NextResponse.next({ request: { headers: requestHeaders } });

  // preview·dev·localhost 등 정식 호스트가 아닌 배포본은 검색 결과에서 제외한다.
  // canonical만으로는 별도 호스트의 색인을 완전히 막을 수 없어 응답 헤더도 함께 제공한다.
  if (request.nextUrl.hostname !== PRODUCTION_HOST) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  return response;
}

export const config = {
  matcher: [
    // 정적 파일, _next 내부, API, favicon 제외
    "/((?!_next/static|_next/image|favicon.ico|fonts|images|icons).*)",
  ],
};
