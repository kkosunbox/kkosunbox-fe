import "server-only";

import { cookies } from "next/headers";
import { ACQUISITION_COOKIE, parseAcquisition, type Acquisition } from "./acquisitionCookie";

/** 서버에서 가입 요청에 사용할 캡처된 유입 경로를 읽는다. 없으면 빈 객체(=direct). */
export async function getStoredAcquisitionFromServer(): Promise<Acquisition> {
  const raw = (await cookies()).get(ACQUISITION_COOKIE)?.value;
  return parseAcquisition(raw) ?? {};
}
