import { describe, expect, it } from "vitest";
import {
  isNewVisit,
  parseAcquisition,
  readLandingAcquisition,
  resolveAcquisitionToStore,
  resolveVisitorId,
  visitSessionKey,
} from "@/features/acquisition/lib";

const resolve = (url: string, referer: string | null, hasStoredAcquisition = false) =>
  resolveAcquisitionToStore({ url: new URL(url), referer, hasStoredAcquisition });

describe("resolveAcquisitionToStore", () => {
  it("인스타 링크인바이오 UTM을 저장한다 (fbclid는 무시)", () => {
    expect(
      resolve(
        "https://kkosunbox.com/?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=abc",
        "https://l.instagram.com/",
        true,
      ),
    ).toEqual({
      utmSource: "ig",
      utmMedium: "social",
      utmContent: "link_in_bio",
      referrer: "https://l.instagram.com/",
      landingPath: "/",
    });
  });

  it("네이버 검색 referrer를 저장한다", () => {
    expect(resolve("https://kkosunbox.com/about", "https://search.naver.com/search.naver?query=a")).toEqual({
      referrer: "https://search.naver.com/search.naver?query=a",
      landingPath: "/about",
    });
  });

  it("자사·소셜 로그인·결제 referrer는 유입으로 보지 않는다", () => {
    expect(resolve("https://kkosunbox.com/", "https://kkosunbox.com/about", true)).toBeNull();
    expect(resolve("https://kkosunbox.com/", "https://kauth.kakao.com/oauth", true)).toBeNull();
    expect(resolve("https://dev.kkosunbox.com/", "https://dev.kkosunbox.com/x", true)).toBeNull();
    expect(resolve("https://kkosunbox.com/", "https://api.tosspayments.com/", true)).toBeNull();
  });

  it("신호가 없으면 기존 값이 없을 때만 direct 랜딩을 남긴다", () => {
    expect(resolve("https://kkosunbox.com/subscribe", null)).toEqual({ landingPath: "/subscribe" });
    expect(resolve("https://kkosunbox.com/subscribe", null, true)).toBeNull();
  });
});

describe("parseAcquisition", () => {
  it("알려진 문자열 필드만 남긴다", () => {
    expect(parseAcquisition(JSON.stringify({ utmSource: "ig", evil: "x", referrer: 1 }))).toEqual({
      utmSource: "ig",
    });
    expect(parseAcquisition("not json")).toBeNull();
    expect(parseAcquisition(undefined)).toBeNull();
  });
});

describe("방문 세션 판단", () => {
  const landing = (url: string, referer: string | null) =>
    readLandingAcquisition({ url: new URL(url), referer });

  it("세션이 없으면 새 방문", () => {
    const { acquisition, hasSignal } = landing("https://kkosunbox.com/", null);
    const sessionKey = visitSessionKey(acquisition, hasSignal);
    expect(isNewVisit({ storedSessionKey: undefined, sessionKey, hasSignal })).toBe(true);
  });

  it("같은 UTM 링크 새로고침은 같은 방문", () => {
    const { acquisition, hasSignal } = landing(
      "https://kkosunbox.com/?utm_source=ig&utm_medium=social",
      "https://l.instagram.com/",
    );
    const sessionKey = visitSessionKey(acquisition, hasSignal);
    expect(isNewVisit({ storedSessionKey: sessionKey, sessionKey, hasSignal })).toBe(false);
  });

  it("세션 중 다른 유입(네이버 검색)으로 들어오면 새 방문", () => {
    const ig = landing("https://kkosunbox.com/?utm_source=ig", null);
    const naver = landing("https://kkosunbox.com/", "https://search.naver.com/search.naver?query=a");
    expect(
      isNewVisit({
        storedSessionKey: visitSessionKey(ig.acquisition, ig.hasSignal),
        sessionKey: visitSessionKey(naver.acquisition, naver.hasSignal),
        hasSignal: naver.hasSignal,
      }),
    ).toBe(true);
  });

  it("세션 중 신호 없는 이동은 새 방문이 아님", () => {
    const { acquisition, hasSignal } = landing("https://kkosunbox.com/about", "https://kkosunbox.com/");
    expect(
      isNewVisit({ storedSessionKey: "ig||||", sessionKey: visitSessionKey(acquisition, hasSignal), hasSignal }),
    ).toBe(false);
  });

  it("방문자 ID는 유효한 UUID면 재사용, 아니면 새로 발급", () => {
    const id = "123e4567-e89b-42d3-a456-426614174000";
    expect(resolveVisitorId(id)).toEqual({ visitorId: id, isNew: false });
    const fresh = resolveVisitorId("bad");
    expect(fresh.isNew).toBe(true);
    expect(fresh.visitorId).toMatch(/^[0-9a-f-]{36}$/);
  });
});
