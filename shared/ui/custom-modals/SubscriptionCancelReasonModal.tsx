"use client";

import { useState } from "react";
import { REASON_DETAIL_MAX_LENGTH } from "@/shared/config/inputLimits";
import ModalShell from "../modal/ModalShell";

/** 이 사유를 고르면 해지 대신 쉬어가기를 권한다. */
const REASON_SNACKS_LEFT = "간식이 아직 많이 남아 있어요.";

export const SUBSCRIPTION_CANCEL_REASONS = [
  "매달 내는 구독료가 부담돼요.",
  "우리 아이 입맛에 잘 안맞아요.",
  REASON_SNACKS_LEFT,
  "간식 양에 비해 가격이 비싼 것 같아요.",
  "배송이 늦거나 불편했어요.",
  "기타",
] as const;

export interface CancelReasonValue {
  /** 선택한 해지 사유 */
  reason: string;
  /** 추가 의견 (선택) */
  detail?: string;
}

interface Props {
  onClose: () => void;
  onSubmit: (value: CancelReasonValue) => void;
  /** 쉬어가기로 전환하는 동작. 쉬어가기가 가능한 구독일 때만 넘긴다. */
  onPause?: () => void;
}

/** 구독 해지 직전, 해지 사유 1개 선택 + 한마디(선택)를 받는 모달 */
export default function SubscriptionCancelReasonModal({ onClose, onSubmit, onPause }: Props) {
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [detail, setDetail] = useState("");

  function handleSubmit() {
    if (!selectedReason) return;
    onSubmit({ reason: selectedReason, detail: detail.trim() || undefined });
  }

  return (
    <ModalShell label="구독 해지 사유" onClose={onClose}>
      <div
        className="relative flex w-full flex-col rounded-[24px] bg-white px-6 pb-6
                   max-md:max-w-[320px] max-md:pt-8 md:max-w-[420px] md:pt-9"
        style={{ filter: "drop-shadow(0px 6px 20px rgba(78,78,78,0.8))" }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="absolute right-6 top-6 flex h-6 w-6 items-center justify-center transition-opacity hover:opacity-70"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14.5 1.5L1.5 14.5M1.5 1.5L14.5 14.5" stroke="var(--color-text-secondary)" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>

        <h2 className="pr-8 font-bold leading-[125%] tracking-[-0.02em] text-black max-md:text-[20px] md:text-[24px]">
          해지하시는 <span className="text-[var(--color-modal-danger)]">이유</span>를
          <br />
          알려주세요.
        </h2>
        <p className="mt-2 font-medium leading-[160%] tracking-[-0.04em] text-[var(--color-modal-body)] max-md:text-[13px] md:text-[14px]">
          더 나은 꼬순박스를 만드는 데 소중히 참고할게요.
        </p>

        <fieldset className="mt-5">
          <legend className="sr-only">해지 사유</legend>
          <div className="flex flex-col gap-2">
            {SUBSCRIPTION_CANCEL_REASONS.map((reason) => {
              const checked = selectedReason === reason;
              return (
                <label
                  key={reason}
                  className={[
                    "flex min-h-11 cursor-pointer items-center gap-3 rounded-[8px] border bg-white px-4 py-2.5 transition-colors",
                    checked ? "border-[var(--color-cta-button)]" : "border-[var(--color-text-muted)]",
                  ].join(" ")}
                >
                  <input
                    type="radio"
                    name="subscription-cancel-reason"
                    checked={checked}
                    onChange={() => setSelectedReason(reason)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={[
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                      checked ? "border-[var(--color-cta-button)]" : "border-[var(--color-border)]",
                    ].join(" ")}
                  >
                    {checked ? <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-cta-button)]" /> : null}
                  </span>
                  <span className="text-body-14-m text-[var(--color-text)]">{reason}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {onPause && selectedReason === REASON_SNACKS_LEFT ? (
          <div className="mt-3 rounded-[12px] bg-[var(--color-surface-light)] px-4 py-3">
            <p className="text-body-14-sb text-[var(--color-text)]">
              해지 대신 <span className="text-[var(--color-modal-restart)]">쉬어가기</span>는 어떠세요?
            </p>
            <p className="mt-1 break-keep text-body-13-m leading-[150%] text-[var(--color-text-secondary)]">
              이번 달 결제를 한 번 건너뛰고, 구독 등급과 기존 혜택은 그대로 유지돼요.
            </p>
            <button
              type="button"
              onClick={onPause}
              className="mt-3 h-10 w-full rounded-[8px] bg-[var(--color-modal-restart)] text-body-14-sb text-white transition-opacity hover:opacity-90"
            >
              쉬어가기로 할게요
            </button>
          </div>
        ) : null}

        <label htmlFor="subscription-cancel-reason-detail" className="mt-4 text-body-14-sb text-[var(--color-text)]">
          한마디 더 남겨주세요 <span className="text-[var(--color-text-secondary)]">(선택)</span>
        </label>
        <textarea
          id="subscription-cancel-reason-detail"
          value={detail}
          onChange={(event) => setDetail(event.target.value)}
          maxLength={REASON_DETAIL_MAX_LENGTH}
          rows={3}
          placeholder="불편하셨던 점이나 바라는 점을 자유롭게 적어주세요."
          className="mt-2 w-full resize-none rounded-[8px] border border-[var(--color-text-muted)] bg-white px-4 py-3 text-body-13-m leading-[1.4] text-[var(--color-text)] outline-none placeholder:text-[var(--color-text-secondary)] focus:border-[var(--color-cta-button)]"
        />
        <p className="mt-1 text-right text-body-13-m text-[var(--color-text-secondary)]">
          {detail.length}/{REASON_DETAIL_MAX_LENGTH}
        </p>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={!selectedReason}
          className="mt-4 h-[48px] w-full rounded-[8px] bg-[var(--color-modal-danger)] font-semibold leading-[150%] tracking-[-0.02em] text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 max-md:text-[14px] md:text-[16px]"
        >
          구독 해지하기
        </button>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 self-center text-[13px] font-medium leading-[16px] tracking-[-0.04em] text-[var(--color-modal-link)] underline transition-opacity hover:opacity-70"
        >
          다음에 할게요
        </button>
      </div>
    </ModalShell>
  );
}
