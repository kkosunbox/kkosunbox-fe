"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import ChecklistRecommendModal from "../custom-modals/ChecklistRecommendModal";
import PlanChangeModal from "../custom-modals/PlanChangeModal";
import ChecklistDeferModal from "../custom-modals/ChecklistDeferModal";
import CouponIssuedModal from "../custom-modals/CouponIssuedModal";
import SubscriptionCancelModal from "../custom-modals/SubscriptionCancelModal";
import SubscriptionRestartModal from "../custom-modals/SubscriptionRestartModal";
import MemberWithdrawModal from "../custom-modals/MemberWithdrawModal";
import ProfileSwitchModal from "../custom-modals/ProfileSwitchModal";
import AccountInfoModal from "../custom-modals/AccountInfoModal";
import SubscriptionCancelWithDeliveryModal from "../custom-modals/SubscriptionCancelWithDeliveryModal";
import PaymentCancelModal from "../custom-modals/PaymentCancelModal";
import SubscriptionPauseModal from "../custom-modals/SubscriptionPauseModal";
import SubscriptionChangeConfirmModal from "../custom-modals/SubscriptionChangeConfirmModal";
import DeliveryReviewModal from "../custom-modals/DeliveryReviewModal";
import SubscriptionCancelReasonModal, {
  type CancelReasonValue,
} from "../custom-modals/SubscriptionCancelReasonModal";
import AlertModal, { type AlertModalOptions } from "./AlertModal";
import { alertStore } from "./alertStore";

export type ModalType =
  | "checklist-recommend"
  | "plan-change"
  | "checklist-defer"
  | "coupon-issued"
  | "subscription-cancel"
  | "subscription-restart"
  | "member-withdraw"
  | "profile-switch"
  | "account-info"
  | "subscription-cancel-with-delivery"
  | "payment-cancel"
  | "subscription-pause"
  | "subscription-change-confirm"
  | "delivery-review";

interface ModalContextValue {
  openModal: (type: ModalType, onConfirm?: () => void, onConfirm2?: () => void) => void;
  openAlert: (options: AlertModalOptions) => void;
  closeModal: () => void;
  /**
   * 구독 해지 사유(1개 선택 + 한마디 선택 입력)를 받은 뒤 onSubmit을 호출한다.
   * onPause를 넘기면 '간식이 남았어요' 선택 시 쉬어가기 전환을 권한다.
   */
  openCancelReasonModal: (
    onSubmit: (value: CancelReasonValue) => void,
    options?: { onPause?: () => void },
  ) => void;
}

const ModalContext = createContext<ModalContextValue | null>(null);

export function ModalProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<ModalType | null>(null);
  const [activeConfirm, setActiveConfirm] = useState<(() => void) | null>(null);
  const [activeConfirm2, setActiveConfirm2] = useState<(() => void) | null>(null);
  const [alertOptions, setAlertOptions] = useState<AlertModalOptions | null>(null);
  const [cancelReasonSubmit, setCancelReasonSubmit] = useState<
    ((value: CancelReasonValue) => void) | null
  >(null);
  const [cancelReasonPause, setCancelReasonPause] = useState<(() => void) | null>(null);

  const closeModal = useCallback(() => {
    setAlertOptions((prev) => {
      prev?.onDismiss?.();
      return null;
    });
    setActive(null);
    setActiveConfirm(null);
    setActiveConfirm2(null);
    setCancelReasonSubmit(null);
    setCancelReasonPause(null);
  }, []);

  const openModal = useCallback((type: ModalType, onConfirm?: () => void, onConfirm2?: () => void) => {
    setAlertOptions(null);
    setCancelReasonSubmit(null);
    setCancelReasonPause(null);
    setActive(type);
    setActiveConfirm(onConfirm ? () => onConfirm : null);
    setActiveConfirm2(onConfirm2 ? () => onConfirm2 : null);
  }, []);

  const openAlert = useCallback((options: AlertModalOptions) => {
    setActive(null);
    setActiveConfirm(null);
    setCancelReasonSubmit(null);
    setCancelReasonPause(null);
    setAlertOptions(options);
  }, []);

  const openCancelReasonModal = useCallback(
    (onSubmit: (value: CancelReasonValue) => void, options?: { onPause?: () => void }) => {
      setAlertOptions(null);
      setActive(null);
      setActiveConfirm(null);
      setActiveConfirm2(null);
      setCancelReasonSubmit(() => onSubmit);
      setCancelReasonPause(options?.onPause ? () => options.onPause! : null);
    },
    [],
  );

  /* 외부 스토어 구독 — React 밖에서 openAlertModal() 호출 시 반영 */
  useEffect(() => {
    return alertStore.subscribe((options) => {
      if (options) openAlert(options);
      else closeModal();
    });
  }, [openAlert, closeModal]);

  /* ESC 닫기와 배경 스크롤 잠금은 더 이상 여기서 다루지 않는다.
   * 모든 모달이 네이티브 <dialog>(ModalShell)라서 ESC는 top layer 최상단 다이얼로그가 받고,
   * 스크롤 잠금은 globals.css의 `body:has(dialog:modal)`가 건다.
   * 예전 방식은 모달마다 잠금 구현이 흩어져 있어, 중첩 시 안쪽 모달이 닫히면
   * 바깥 모달이 열려 있는데도 cleanup이 잠금을 풀어버리는 문제가 있었다. */

  /* 먼저 닫고 콜백을 실행한다 — 콜백이 다음 모달(예: 해지 사유)을 동기적으로 열어도
   * 뒤이은 closeModal()이 그 모달까지 닫아버리지 않도록. */
  const handleConfirm = activeConfirm
    ? () => { closeModal(); activeConfirm(); }
    : undefined;

  const handleConfirm2 = activeConfirm2
    ? () => { closeModal(); activeConfirm2(); }
    : undefined;

  return (
    <ModalContext.Provider value={{ openModal, openAlert, closeModal, openCancelReasonModal }}>
      {children}

      {/* 커스텀 모달 */}
      {active === "checklist-recommend" && <ChecklistRecommendModal onClose={closeModal} onConfirm={handleConfirm} />}
      {active === "plan-change"          && <PlanChangeModal onClose={closeModal} />}
      {active === "checklist-defer"      && <ChecklistDeferModal onClose={closeModal} />}
      {active === "coupon-issued"        && <CouponIssuedModal onClose={closeModal} />}
      {active === "subscription-cancel"  && <SubscriptionCancelModal onClose={closeModal} onConfirm={handleConfirm} />}
      {active === "subscription-restart" && <SubscriptionRestartModal onClose={closeModal} onConfirm={handleConfirm} />}
      {active === "member-withdraw"      && <MemberWithdrawModal onClose={closeModal} onConfirm={handleConfirm} />}
      {active === "profile-switch"       && <ProfileSwitchModal onClose={closeModal} />}
      {active === "account-info"         && <AccountInfoModal onClose={closeModal} />}
      {active === "subscription-cancel-with-delivery" && <SubscriptionCancelWithDeliveryModal onClose={closeModal} onConfirm={handleConfirm} onConfirm2={handleConfirm2} />}
      {active === "payment-cancel"       && <PaymentCancelModal onClose={closeModal} onConfirm={handleConfirm} onConfirm2={handleConfirm2} />}
      {active === "subscription-pause"   && <SubscriptionPauseModal onClose={closeModal} onConfirm={handleConfirm} />}
      {active === "subscription-change-confirm" && <SubscriptionChangeConfirmModal onClose={closeModal} onConfirm={handleConfirm} />}
      {active === "delivery-review"             && <DeliveryReviewModal onClose={closeModal} onConfirm={handleConfirm} />}

      {cancelReasonSubmit && (
        <SubscriptionCancelReasonModal
          onClose={closeModal}
          onSubmit={(value) => { closeModal(); cancelReasonSubmit(value); }}
          onPause={cancelReasonPause ? () => { closeModal(); cancelReasonPause(); } : undefined}
        />
      )}

      {/* 범용 알림 모달 */}
      {alertOptions && <AlertModal {...alertOptions} onClose={closeModal} />}
    </ModalContext.Provider>
  );
}

export function useModal(): ModalContextValue {
  const ctx = useContext(ModalContext);
  if (!ctx) throw new Error("useModal must be used within <ModalProvider>");
  return ctx;
}
