import { apiClient } from "@/shared/lib/api";
import type {
  CancelPaymentRequest,
  CancelSubscriptionRequest,
  ChangeBillingDayRequest,
  ChangePlanRequest,
  ChangePlanResponse,
  ChangeDeliveryAddressRequest,
  CreateSubscriptionRequest,
  CreateSubscriptionResponse,
  GetCouponInfoRequest,
  CouponInfo,
  PauseSubscriptionResponse,
  PaymentHistoryResponse,
  PaginatedPaymentHistoryResponse,
  DeliveryStatusSummaryResponse,
  GetPaymentHistoryParams,
  PaymentReceiptResponse,
  QuoteSubscriptionPriceRequest,
  QuoteSubscriptionPriceResponse,
  SubscriptionListResponse,
  SubscriptionPlanListResponse,
  UserSubscriptionDto,
} from "./types";
import { planListQuery } from "../lib/planListQuery";

/**
 * 구독 플랜 목록 조회.
 * - `profileId` 전달 시 그 프로필의 체크리스트 답변 기준으로 `isRecommended`가 채워진다.
 * - `referralCode` 전달 시 유효한 코드면 `referralDiscounted*` 3종이 채워진다.
 *   초대 할인가를 보여주는 화면은 반드시 이 값을 넘겨야 한다 — 안 넘기면 정가만 내려온다.
 */
export function getSubscriptionPlans(profileId?: number, referralCode?: string) {
  return apiClient.get<SubscriptionPlanListResponse>(
    `/v1/subscriptions/plans${planListQuery(profileId, referralCode)}`,
  );
}

/** 구독 시작 (빌링키 등록 필요, 구독 생성 즉시 결제 진행) */
export function createSubscription(body: CreateSubscriptionRequest) {
  return apiClient.post<CreateSubscriptionResponse>("/v1/subscriptions", body);
}

/** 내 구독 목록 조회 */
export function getSubscriptions() {
  return apiClient.get<SubscriptionListResponse>("/v1/subscriptions");
}

/** 구독 취소 (즉시 취소). cancelEligiblePayments=true 시 결제완료+배송전 건도 함께 환불 */
export function cancelSubscription(
  subscriptionId: number,
  cancelEligiblePayments?: boolean,
  body: CancelSubscriptionRequest = {},
) {
  const query = cancelEligiblePayments ? "?cancelEligiblePayments=true" : "";
  return apiClient.delete<void>(`/v1/subscriptions/${subscriptionId}${query}`, body);
}

/** 구독 이력 삭제 (Cancelled 상태인 구독만 가능) */
export function deleteSubscriptionRecord(subscriptionId: number) {
  return apiClient.delete<void>(`/v1/subscriptions/${subscriptionId}/record`);
}

/** 구독 재활성화 (취소한 구독 복구) */
export function reactivateSubscription(subscriptionId: number) {
  return apiClient.post<void>(
    `/v1/subscriptions/${subscriptionId}/reactivate`,
  );
}

/** 구독 쉬어가기 (이번 달 결제 건너뛰기) — Active/PaymentFailed 상태에서 사용 가능 */
export function pauseSubscription(subscriptionId: number) {
  return apiClient.post<PauseSubscriptionResponse>(
    `/v1/subscriptions/${subscriptionId}/pause`,
  );
}

/** 구독 쉬어가기 해제 (다음 결제일 정상 결제) */
export function resumeSubscription(subscriptionId: number) {
  return apiClient.post<PauseSubscriptionResponse>(
    `/v1/subscriptions/${subscriptionId}/resume`,
  );
}

/**
 * 구독 결제 이력 조회 (deliveryStatus 필터, 페이지네이션 지원).
 *
 * @deprecated 배송관리 화면은 단건 주문까지 합친
 * `features/payment`의 `getCombinedPaymentHistory`(GET /v1/payments)를 쓴다.
 */
export function getPaymentHistory(params?: GetPaymentHistoryParams) {
  const parts: string[] = [];
  if (params?.deliveryStatus) parts.push(`deliveryStatus=${params.deliveryStatus}`);
  if (params?.page !== undefined) parts.push(`page=${params.page}`);
  if (params?.limit !== undefined) parts.push(`limit=${params.limit}`);
  const query = parts.length > 0 ? `?${parts.join("&")}` : "";
  return apiClient.get<PaginatedPaymentHistoryResponse>(`/v1/subscriptions/payments${query}`);
}

/**
 * 배송 상태 요약 조회 (구독 결제 전용).
 *
 * @deprecated 배송관리 화면은 단건 주문까지 합산한
 * `features/payment`의 `getCombinedDeliveryStatusSummary`(GET /v1/payments/delivery-summary)를 쓴다.
 */
export function getDeliveryStatusSummary() {
  return apiClient.get<DeliveryStatusSummaryResponse>("/v1/subscriptions/payments/delivery-summary");
}

/** 구독 단위 결제 이력 조회 */
export function getSubscriptionPaymentHistory(subscriptionId: number) {
  return apiClient.get<PaymentHistoryResponse>(
    `/v1/subscriptions/${subscriptionId}/payments`,
  );
}

/** 결제 취소 (환불) — 결제 완료 + 배송 전 상태 결제 건만 가능 */
export function cancelPayment(
  paymentId: number,
  body: CancelPaymentRequest = {},
) {
  return apiClient.post<void>(
    `/v1/subscriptions/payments/${paymentId}/cancel`,
    body,
  );
}

/** 플랜 변경 (변경 사항은 다음 결제일에 반영) */
export function changePlan(subscriptionId: number, body: ChangePlanRequest) {
  return apiClient.post<ChangePlanResponse>(
    `/v1/subscriptions/${subscriptionId}/plan/change`,
    body,
  );
}

/** 구독 배송지 변경 */
export function changeDeliveryAddress(
  subscriptionId: number,
  body: ChangeDeliveryAddressRequest,
) {
  return apiClient.patch<UserSubscriptionDto>(
    `/v1/subscriptions/${subscriptionId}/delivery-address`,
    body,
  );
}

/**
 * 구독 결제일 변경 (매달 1~31일).
 * 변경된 결제일이 오늘 이전이거나 같으면 다음 달부터, 오늘 이후면 이번 달부터 적용된다.
 */
export function changeBillingDay(subscriptionId: number, body: ChangeBillingDayRequest) {
  return apiClient.patch<UserSubscriptionDto>(
    `/v1/subscriptions/${subscriptionId}/billing-day`,
    body,
  );
}

/** 결제 영수증 PDF URL 조회 */
export function getPaymentReceipt(paymentId: string) {
  return apiClient.get<PaymentReceiptResponse>(
    `/v1/subscriptions/payment/${paymentId}/receipt`,
  );
}

/** 쿠폰 정보 조회 */
export function getCouponInfo(body: GetCouponInfoRequest) {
  return apiClient.post<CouponInfo>("/v1/subscriptions/coupon/info", body);
}

/** 구독 결제 예정 금액 조회 — 서버가 쿠폰·레퍼럴까지 반영해 확정한 금액을 반환한다 */
export function getSubscriptionPriceQuote(body: QuoteSubscriptionPriceRequest) {
  return apiClient.post<QuoteSubscriptionPriceResponse>("/v1/subscriptions/price", body);
}
