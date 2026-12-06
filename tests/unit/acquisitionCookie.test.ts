import { describe, expect, it } from "vitest";
import { parseAcquisition, resolveAcquisitionToStore } from "@/features/acquisition/lib";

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
