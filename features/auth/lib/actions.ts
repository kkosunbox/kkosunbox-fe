"use server";

import { cookies } from "next/headers";
import { COOKIE_NAME, COOKIE_MAX_AGE_SEC } from "./constants";
import { login as loginApi, signup as signupApi } from "../api/authApi";
import { apiClient, ApiError, getErrorMessage } from "@/shared/lib/api";
import type { User } from "../api/types";
import type { AuthUser } from "../model/types";
import { toAuthUser } from "./mapUser";
import { getStoredInviteCodeFromServer } from "@/features/referral/lib/serverInviteCode";
import { isValidInviteCode } from "@/features/referral/lib/inviteCodeCookie";
import { getStoredAcquisitionFromServer } from "@/features/acquisition/lib/serverAcquisition";

const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: COOKIE_MAX_AGE_SEC,
};

export async function loginAction(
  email: string,
  password: string,
): Promise<{
  user?: AuthUser;
  accessToken?: string;
  refreshToken?: string;
  error?: string;
}> {
  try {
    const data = await loginApi({ email, password });

    // API 스펙상 200이어도 null 가능
    if (!data.accessToken || !data.refreshToken || !data.user) {
      return { error: "로그인 처리 중 오류가 발생했습니다." };
    }

    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, data.accessToken, COOKIE_OPTS);

    return {
      user: toAuthUser(data.user),
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    };
  } catch (err) {
    if (err instanceof ApiError && (err.isUnauthorized || err.statusCode === 400)) {
      return { error: "아이디 또는 비밀번호가 올바르지 않습니다." };
    }
    return { error: getErrorMessage(err, "로그인 중 오류가 발생했습니다.") };
  }
}

export async function signupAction(
  emailVerifiedToken: string,
  password: string,
  phone: string,
  isAllowTerms: boolean,
  isAllowPrivacy: boolean,
  isAllowMarketing: boolean,
  enteredReferralCode?: string,
): Promise<{
  user?: AuthUser;
  accessToken?: string;
  refreshToken?: string;
  error?: string;
}> {
  try {
    const referralCode = await resolveSignupReferralCode(enteredReferralCode);
    const acquisition = await getStoredAcquisitionFromServer();
    const data = await signupApi({
      emailVerifiedToken,
      password,
      phone,
      isAllowTerms,
      isAllowPrivacy,
      isAllowMarketing,
      ...(referralCode ? { referralCode } : {}),
      acquisition,
    });

    // API 스펙상 200이어도 null 가능
    if (!data.accessToken || !data.refreshToken) {
      return { error: "회원가입 처리 중 오류가 발생했습니다." };
    }

    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, data.accessToken, COOKIE_OPTS);

    return {
      ...(data.user ? { user: toAuthUser(data.user) } : {}),
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    };
  } catch (err) {
    return { error: getErrorMessage(err, "회원가입 중 오류가 발생했습니다.") };
  }
}

/** 소셜 신규 가입의 약관 동의와 연락처 입력을 완료한다. */
export async function completeSignupAction(
  isAllowTerms: boolean,
  isAllowPrivacy: boolean,
  isAllowMarketing: boolean,
  phone: string,
  enteredReferralCode?: string,
): Promise<{ user?: AuthUser; error?: string }> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return { error: "로그인 정보가 만료되었습니다. 다시 로그인해주세요." };

    const referralCode = await resolveSignupReferralCode(enteredReferralCode);
    const acquisition = await getStoredAcquisitionFromServer();
    const data = await apiClient.post<User>(
      "/v1/auth/complete-signup",
      {
        isAllowTerms,
        isAllowPrivacy,
        isAllowMarketing,
        phone,
        ...(referralCode ? { referralCode } : {}),
        acquisition,
      },
      { token, skipRefresh: true },
    );
    return { user: toAuthUser(data) };
  } catch (err) {
    return { error: getErrorMessage(err, "회원가입을 완료하지 못했습니다.") };
  }
}

async function resolveSignupReferralCode(enteredReferralCode?: string): Promise<string | undefined> {
  const storedCode = await getStoredInviteCodeFromServer();
  if (storedCode) return storedCode;

  const enteredCode = enteredReferralCode?.trim() ?? "";
  return enteredCode && isValidInviteCode(enteredCode) ? enteredCode : undefined;
}

export async function socialLoginAction(
  provider: "google" | "naver" | "kakao",
  code: string,
  callbackUrl: string,
): Promise<{
  user?: AuthUser;
  accessToken?: string;
  refreshToken?: string;
  isNewUser?: boolean;
  error?: string;
}> {
  try {
    const { loginWithGoogle, loginWithNaver, loginWithKakao } = await import(
      "../api/authApi"
    );

    const apiByProvider = {
      google: loginWithGoogle,
      naver: loginWithNaver,
      kakao: loginWithKakao,
    } as const;

    const data = await apiByProvider[provider]({ code, callbackUrl });

    if (!data.accessToken || !data.refreshToken || !data.user) {
      return { error: "소셜 로그인 처리 중 오류가 발생했습니다." };
    }

    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, data.accessToken, COOKIE_OPTS);

    return {
      user: toAuthUser(data.user),
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      isNewUser: data.isNewUser,
    };
  } catch (err) {
    return {
      error: getErrorMessage(err, "소셜 로그인 중 오류가 발생했습니다."),
    };
  }
}

/**
 * 새로고침 직후 클라이언트 메모리에 accessToken을 올린다.
 * httpOnly 쿠키는 JS에서 읽을 수 없어, SSR 세션(initialUser)이 있을 때만 서버 액션으로 전달한다.
 */
export async function bootstrapClientAccessTokenAction(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value ?? null;
}

/** 클라이언트 세션 복구(refresh) 후 SSR 쿠키도 동기화 */
export async function syncAuthCookieAction(accessToken: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, accessToken, COOKIE_OPTS);
}

export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
