# Design System Context

## 색상 규칙 (필수)

> **하드코딩 금지.** JSX에서 `text-[#XXXXXX]`, `bg-[#XXXXXX]` 형태의 인라인 hex 값 사용 금지.
> 모든 색상은 `var(--color-*)` 토큰 또는 Tailwind 시맨틱 값(`text-white`, `bg-white`)으로만 사용한다.
>
> **새 색상 추가 시 절차:**
> 1. `app/globals.css` `:root` 블록에 `--color-{이름}: {값}` 추가
> 2. `@theme inline` 블록에 동일하게 등록
> 3. 이 문서의 토큰 표에 추가

---

## Color System

### 브랜드스토리

| Token | HEX | 용도 |
|---|---|---|
| `--color-story-card-border` | `#FFBB79` | 고민 아이콘 카드 테두리 |
| `--color-story-ingredient-bg` | `#F3B06C` | 원료 섹션 그라디언트 |
| `--color-story-step-one` | `#FEECD9` | 소량 제작 카드 |
| `--color-story-step-two` | `#FAF0E7` | 직접 확인 카드 |
| `--color-story-step-three` | `#FFF4D9` | 포장 카드 |
| `--color-story-step-text` | `#787272` | 제작 과정 설명 |
| `--color-story-balance-bg` | `#FFF1E4` | 맛과 건강 섹션 배경 |
| `--color-story-cta-bg` | `#EFEFEF` | 브랜드 스토리 CTA 배경 및 1920px 이미지 좌우 여백 |

레퍼런스: `.claude/assets/screenshots/image-001.png`
구현 파일: `app/globals.css`

### Brand

| Token | HEX | 용도 |
|---|---|---|
| `--color-primary` | `#C97A3D` | Corgi Brown — 로고, 브랜드 아이콘, 메인 버튼 |
| `--color-secondary` | `#F6E9DD` | Warm Beige — 카드, 섹션 배경, 패키지 디자인 |
| `--color-accent` | `#7FB3FF` | Soft Sky Blue — 링크, 강조 요소, CTA |
| `--color-accent-soft` | `#E5F0FF` | Light Sky — 폼 세그먼트·칩 선택 배경 (체크리스트 성별 등) |
| `--color-accent-orange` | `#EE681A` | Warm Orange — 데코 강조 ("for you" 등) |
| `--color-checkbox-checked` | `#F1923A` | 체크박스 선택 상태 배경 |
| `--color-cta-button` | `#EC7700` | 진한 오렌지 — 사이트 전역 CTA 버튼 (WhyChoose, PlanPicker, 주문 등) |
| `--color-cta-button-soft` | `#E0770C` | `--color-cta-button`의 저채도 변형 (S 100%→90%, hue·명도 동일) — dim 배경 위 모달 CTA 전용 |
| `--color-profile-gender-selected-bg` | `#FFE8DC` | 프로필 작성 모달 성별 선택 배경 |

### Surface

| Token | HEX | 용도 |
|---|---|---|
| `--color-background` | `#FFF9F3` | Cream White — 전체 기본 배경 |
| `--color-surface-dark` | `#171713` | Near Black — 다크 섹션 배경 (Stats Bar 등) |
| `--color-surface-warm` | `#FFF8F2` | Warm Light — 따뜻한 섹션 배경 |
| `--color-checklist-bg` | `#FFFDF3` | 마이페이지 체크리스트 패널 배경 (Figma Rectangle 974) |
| `--color-surface-peach` | `#FFF3E6` | Warm Peach — 구독관리 상단 배경 |
| `--color-subscription-header-bg` | `#FFF7E8` | 구독관리 페이지 상단 배경 밴드 (구독상세와 동일 색상) |
| `--color-subscription-detail-header-bg` | `#FFF7E8` | 구독상세 페이지 상단 배경 밴드 |
| `--color-subscribe-promo-bg` | `#FFF7E8` | 구매관리 하단 구독 유도 배너 배경 |
| `--color-package-panel-bg` | `#FFF6DF` | 단품몰 내 패키지 패널·모바일 바텀시트 배경 |
| `--color-package-progress-track` | `#E2E2E2` | 내 패키지 진행바 트랙 |
| `--color-package-divider` | `#D9D9D9` | 내 패키지 선택상품 구분선 |
| `--color-surface-light` | `#F8F8F8` | 연한 회색 섹션 배경 |
| `--color-product-detail-gif-gap` | `#F8F6E1` | 단품 상세 GIF 하단 피그마 여백 |
| `--color-drawer-item-active` | `#FFF9E9` | 모바일 드로워 네비 활성 아이템 배경 |
| `--color-drawer-header-bg` | `#FFFCF6` | 모바일 드로워 상단 프로필 영역 배경 |
| `--color-profile-menu-surface` | `#FFF9E9` | 프로필 드롭다운 헤더·모바일 드로워 장식 도형 |
| `--color-menu-shortcut-icon` | `#E9AA70` | 모바일 드로워 단축 메뉴 아이콘 |
| `--color-support-faq-surface` | `#FFF7E8` | 고객센터 FAQ 패널 배경 |
| `--color-mypage-greeting-surface` | `#FFF2BF` | 마이페이지 PC 인사 배너 배경 |
| `--color-checklist-summary-label` | `#757575` | 마이페이지 PC 체크리스트 요약 항목 라벨 |
| `--color-profile-edit-badge-bg` | `#F3F3F3` | 마이페이지 PC 프로필 사진 편집 버튼 배경 |
| `--color-support-faq-active` | `#FFF2DA` | 고객센터 열린 FAQ 아코디언 배경 (`--support-faq-active-color` 원본 참조) |
| `--color-withdraw-profile-bg` | `#FDF5E7` | 탈퇴 확인 페이지 프로필 배너 배경 |
| `--color-support-banner-heading` | `#A96937` | 고객센터 CTA 배너 질문 라인 |
| `--color-inquiry-banner-heading` | `#43270B` | 내 문의내역 안내 배너 제목 |
| `--color-inquiry-banner-text` | `#884613` | 내 문의내역 안내 배너 설명 |
| `--color-inquiry-answer-bg` | `#FFF9ED` | 내 문의내역 펼친 항목 답변 박스 배경 |
| `--color-inquiry-badge-border` | `#DEDEDE` | 내 문의내역 상태 뱃지 테두리 |
| `--color-inquiry-done` | `#16AD49` | 내 문의내역 '답변완료' 뱃지 텍스트 |
| `--color-inquiry-done-bg` | `#F0FFF2` | 내 문의내역 '답변완료' 뱃지 배경 |
| `--color-recommend-reason-bg` | `#FFFBE9` | 체크리스트 추천이유 패널 배경 |
| `--color-recommend-reason-title` | `#AB4B00` | 체크리스트 추천이유 ✔ 제목 색상 |
| `--color-stats-bar-bg` | `#101010` | 메인 StatsBar 배경 |
| `--color-footer-bg` | `#F89602` | 사이트 푸터 배경 (메인 리디자인 오렌지) |
| `--color-purchase-banner-bg` | `#04522A` | 단품몰 상단 프로모션 배너 배경 |
| `--color-footer-divider` | `#6F6969` | 푸터 구분선 |
| `--color-footer-text` | `#999999` | 푸터 본문·내비·SNS 아이콘 |
| `--color-beige` | `#E8CFB9` | Beige — 테두리, 불릿, 서클 bg 등 장식 요소 |
| `--color-why-bg` | `#584B40` | WhyGallery 섹션 배경 |
| `--color-top-band-bg` | `#8E6642` | 주문 가격합산 띠 · 구독상세 플랜선택 띠 배경 |
| `--color-top-band-label` | `#D8D8D8` | 상단 info 띠 라벨 텍스트 (예: '단품 구매') |
| `--color-top-band-highlight` | `#FFB56B` | 상단 info 띠 강조 텍스트 (제품구성 등) |
| `--color-gallery-cta-peach` | `#FFE2C8` | WhyGallery 하단 단색 타일 |
| `--color-gallery-peach-soft` | `#FFD6B0` | WhyGallery 상단 단색 타일 |
| `--color-gallery-peach-warm` | `#FFC086` | WhyGallery 상단 단색 타일 |
| `--color-gallery-sage-muted` | `#8C9075` | WhyGallery 하단 단색 타일 |

### Hero

| Token | HEX | 용도 |
|---|---|---|
| `--color-hero-bg` | `#F6E1CE` | Hero 섹션 배경 |
| `--color-hero-shape` | `#F2D0B1` | Hero 장식 도형 배경 |
| `--color-hero-heading` | `#464646` | Hero 헤딩 텍스트 |
| `--color-hero-subtext` | `#6C411F` | Hero 서브카피 텍스트 |
| `--color-hero-tagline` | `#C37132` | Hero 해시태그 문구 텍스트 |
| `--color-hero-third-tagline` | `#813800` | Hero 슬라이드3 해시태그 |
| `--color-hero-third-cta` | `#89431D` | Hero 슬라이드3 CTA 버튼 |
| `--color-hero-cta-bg` | `#454545` | Hero CTA 버튼 배경 |
| `--color-referral-offer-badge` | `#5B792F` | 레퍼럴 공용 첫 달 할인 Hero 상단 배지 |
| `--color-referral-hero-badge` | `#4C6E1B` | 초대 Hero 상단 배지 |
| `--color-referral-hero-blob` | `#FDD59F` | 초대 Hero 좌상단 블롭 |
| `--color-referral-hero-caption-bg` | `#FFF5DB` | 초대 Hero 인플루언서 카드 캡션 배경 |
| `--color-referral-hero-photo-bg` | `#FFC16E` | 초대 Hero 인플루언서 사진 없음/로딩 배경 |
| `--color-referral-coupon-title` | `#F27A00` | 초대 Hero 쿠폰 타이틀 텍스트 |
| `--color-referral-coupon-shadow` | `#C97A3E` | 초대 Hero 쿠폰 카드 그림자 |
| `--color-referral-coupon-face-edge` | `#FFE7C6` | 초대 Hero 쿠폰 카드 면 가장자리 |
| `--color-referral-offer-price` | `#C01919` | 초대 혜택 박스 첫 달 금액 |
| `--color-referral-offer-border` | `#ED7E7E` | 초대 혜택 박스 테두리 (패키지 쇼케이스) |
| `--color-referral-offer-border-soft` | `#F39999` | 초대 혜택 박스 테두리 (구독 상세 가격 패널) |
| `--color-referral-first-month-chip-bg` | `#C00000` | 패키지 쇼케이스 '첫 달 추가할인' 칩 배경 |
| `--color-plan-discount-badge-bg` | `#FFE8DB` | 구독 상세 '구독 N%할인' 배지 배경 |

### CTA / About

| Token | HEX | 용도 |
|---|---|---|
| `--color-cta-logo-bg` | `#F9D5B4` | About CTA 로고 카드 배경 |
| `--color-cta-sage-bg` | `#D3E2BE` | About CTA 텍스트 카드 배경 |
| `--color-text-cta` | `#595045` | About CTA 헤딩/본문 텍스트 |
| `--color-about-cta-bg` | `#FCF4E7` | About CTA 섹션 배경 |
| `--color-about-hero-bg` | `#FFF2D8` | About Hero 섹션 배경 |
| `--color-about-hero-accent` | `#FFA348` | About Hero 강조 문구 |
| `--color-about-feature-heading` | `#49403B` | About Feature 섹션 헤딩 |

### Tier

| Token | HEX | 용도 |
|---|---|---|
| `--color-premium` | `#F07F3D` | Premium 플랜 |
| `--color-plus` | `#3E9ED9` | Plus(Standard) 플랜 |
| `--color-basic` | `#3F6900` | Basic 플랜 |
| `--color-card-basic` | `#F2F6E3` | Basic 카드 배경 |
| `--color-card-standard` | `#EAF0F3` | Standard 카드 배경 |
| `--color-card-premium` | `#FBF4EE` | Premium 카드 배경 |
| `--color-basic-light` | `#7DA83E` | Basic Ms Madi 라벨 |
| `--color-plus-light` | `#6DC1F6` | Standard Ms Madi 라벨 |
| `--color-premium-light` | `#FFA763` | Premium Ms Madi 라벨 |

### Brown Scale (웜 배경 위 텍스트/장식)

| Token | HEX | 용도 |
|---|---|---|
| `--color-brown-dark` | `#5C4634` | 웜 배경 위 메인 헤딩 |
| `--color-auth-hint` | `#553922` | 로그인/회원가입 카드 — "계정이 없으신가요?" 등 안내 텍스트 |
| `--color-auth-mobile-tab-track` | `rgba(232, 215, 190, 0.7)` | 모바일 로그인/회원가입 토글 트랙 |
| `--color-brown` | `#9B5825` | 브랜드 중간 브라운 헤딩 |
| `--color-brown-light` | `#D29A6F` | 라이트 브라운 서브텍스트 |
| `--color-amber` | `#A15300` | 앰버 — 재료/포인트 서브헤딩 |
| `--color-tag` | `#D69C70` | 해시태그 배경 |

### Text

| Token | HEX | 용도 |
|---|---|---|
| `--color-text` | `#2F2F2F` | Dark Gray — 기본 본문, UI 텍스트 |
| `--color-text-menu-label` | `#444444` | 모바일 드로워 단축 메뉴 라벨 |
| `--color-text-emphasis` | `#262525` | CTA·오버레이 헤드라인 등 강조 텍스트 |
| `--color-text-secondary` | `#999999` | 보조 텍스트 |
| `--color-text-tertiary` | `#808080` | 비활성 메뉴 텍스트 (드롭다운 항목 등) |
| `--color-text-placeholder` | `#929292` | 프로필 미입력 안내, 힌트 텍스트 |
| `--color-text-label` | `#777777` | 폼·정보 영역 레이블 텍스트 |
| `--color-text-muted` | `#DDDDDD` | 구분선, 비활성 텍스트 |
| `--color-text-caption` | `#C8C8C8` | 이미지 연출 면책 문구 등 부가 캡션 |
| `--color-text-warm` | `#917F71` | Warm Gray — 웜 섹션 서브텍스트 |
| `--color-text-on-warm` | `#555555` | 웜 섹션 헤딩 |
| `--color-page-header-description` | `#43270B` | 페이지 상단 배경 밴드 설명 텍스트 (`--page-header-description-color` 원본 참조) |
| `--color-page-header-bg` | `#FFF2D899` | 장바구니·주문 페이지 상단 배경 밴드 (`--page-header-bg-color` 원본 참조) |
| `--color-text-body-warm` | `#5B5B5B` | 웜 섹션 본문 |
| `--color-text-price` | `#171713` | 강조 가격 텍스트 |
| `--color-text-discount` | `#EC7700` | 할인율 텍스트 (오렌지) |

### Decoration

| Token | HEX | 용도 |
|---|---|---|
| `--color-accent-rust` | `#DC5200` | Burnt Orange — hero Ms Madi 장식 텍스트 |
| `--color-divider-warm` | `#F3DFCF` | Warm Peach — 모바일 섹션 구분선 |
| `--color-divider-neutral` | `#EAEAEA` | Neutral — 프로필 카드 모바일 구분선 등 |
| `--color-input-underline` | `#D9D9D9` | Input underline — 로그인/회원가입 밑줄형 입력창 구분선 |
| `--color-input-error` | `#F21E1E` | Input error — 필수값 미입력·형식 오류 입력창 밑줄 |
| `--color-link-warm` | `#C3824E` | 로그인 회원가입하기 링크 |
| `--color-link-blue` | `#1C67D4` | 체크리스트 모달 본문 강조 링크 |
| `--color-sage` | `#87AB7D` | Sage Green — About CTA 카드 배경 |
| `--color-star` | `#FDD264` | Gold — 리뷰 별점 아이콘 |
| `--color-avatar-1` | `#E8B89B` | 리뷰 프로필 폴백 아바타 배경 1 |
| `--color-avatar-2` | `#C9DBB5` | 리뷰 프로필 폴백 아바타 배경 2 |
| `--color-avatar-3` | `#F7D4A7` | 리뷰 프로필 폴백 아바타 배경 3 |
| `--color-avatar-4` | `#B5C9DB` | 리뷰 프로필 폴백 아바타 배경 4 |
| `--color-avatar-5` | `#DBB5C9` | 리뷰 프로필 폴백 아바타 배경 5 |
| `--color-avatar-6` | `#A5C4A5` | 리뷰 프로필 폴백 아바타 배경 6 |
| `--color-avatar-fallback` | `#B3A79D` | 유저 폴백 아바타 배경 |
| `--color-review-text` | `#2C2C2C` | 리뷰 카드 본문·이름 텍스트 |
| `--color-review-chip` | `#A16240` | 리뷰 카드 구독 기간 칩 |
| `--color-badge-count-bg` | `#D83232` | 헤더 장바구니 개수 뱃지 배경 |
| `--color-header-icon` | `#555555` | 헤더 아이콘 선 (장바구니 등) |

### 확인 모달 (흰 카드 + 일러스트)

| Token | HEX | 용도 |
|---|---|---|
| `--color-modal-body` | `#555555` | 확인 모달 본문 |
| `--color-modal-link` | `#8A8A8A` | 확인 모달 하단 밑줄 링크 |
| `--color-modal-checklist` | `#E9A830` | 체크리스트 거절 안내 모달 강조·버튼 |
| `--color-modal-restart` | `#60ACEF` | 구독 재시작 모달 강조·버튼 |
| `--color-modal-warning` | `#F1923A` | 결제취소·미배송·플랜변경 모달 강조·버튼 |
| `--color-modal-danger` | `#F21E1E` | 계정 탈퇴 모달 강조·버튼 |
| `--shadow-modal-confirm` | `0 4px 12px 4px #0000003D, 0 6px 20px #4E4E4ECC` | 확인 모달 카드 그림자 |

### Gradient

| Token | 값 | 용도 |
|---|---|---|
| `--gradient-hero` | `radial-gradient(#F9D6B5→#ECA265)` | Hero 섹션 배경 |
| `--gradient-hero-dog-fill` | `linear-gradient(→, #F6E8D9 50% / #E1C2A6 50%)` | Hero 슬라이드3(강아지) 데스크탑 좌우 여백 채움 (하드스톱, 사실상 단색 2분할) |
| `--gradient-hero-custom-snack` | `linear-gradient(180deg, #FDEB9A→#FDE692→#FED766)` | Hero 슬라이드1(맞춤간식) 배경 (강아지 컷아웃 이미지 뒤) |
| `--gradient-referral-hero` | `linear-gradient(90deg, #FEF7E8→#FDE9C9→#FDD9AB)` | 초대 Hero 배경 |
| `--gradient-referral-hero-header-shade` | `linear-gradient(180deg, rgba(0,0,0,.4)→0)` | 초대 Hero 투명 헤더 그늘 |
| `--gradient-referral-coupon-face` | `radial-gradient(112% 74% at 61% 43%, #FFF→--color-referral-coupon-face-edge)` | 초대 Hero 쿠폰 카드 면 |
| `--gradient-referral-coupon-stroke` | `linear-gradient(-44deg, #FFF→#FFDAB5→#FFF)` | 초대 Hero 쿠폰 카드 2px 테두리 (마스크로 테두리만 노출) |
| `--gradient-inquiry-hero` | `linear-gradient(263.72deg, …)` | 문의 페이지 상단 히어로 (블루→피치) |
| `--gradient-checklist-hero` | `linear-gradient(268.21deg, …)` | 체크리스트 페이지 상단 히어로 (피치→크림) |

### Tailwind 예외 허용

| 값 | 이유 |
|---|---|
| `text-white` | 범용 시맨틱 값, 토큰 불필요 |
| `bg-white` | 카드 등 순수 흰색 표면에 사용 |

---

## Tailwind v4 베이스 클래스 충돌 규칙 (필수)

> **Tailwind v4에서 베이스 클래스(미디어쿼리 없음)는 미디어쿼리 클래스보다 CSS에서 늦게 생성된다.**
> 따라서 베이스 클래스가 항상 우선 적용되는 버그가 발생한다.
>
> **규칙: 반응형 전환이 필요한 경우 양쪽 모두 미디어쿼리 기반 클래스를 사용한다.**

### 브레이크포인트 5단계

| 단계 | Tailwind prefix | 범위 | JS 상수 |
|---|---|---|---|
| 초소형 | `max-sm:` | < 360px | `BREAKPOINT_SM_PX` |
| 모바일 | `sm:` ~ `max-md:` | 360px – 767px | `BREAKPOINT_SM_PX` / `BREAKPOINT_MD_PX` |
| 태블릿 | `md:` ~ `max-lg:` | 768px – 1199px | `BREAKPOINT_MD_PX` / `BREAKPOINT_LG_PX` |
| 데스크탑 | `lg:` ~ `max-xl:` | 1200px – 1439px | `BREAKPOINT_LG_PX` / `BREAKPOINT_XL_PX` |
| 와이드 | `xl:` | ≥ 1440px | `BREAKPOINT_XL_PX` |

### 표시/숨김 패턴

```tsx
// ✅ 올바른 패턴 — 둘 다 미디어쿼리 기반
<div className="max-md:hidden">태블릿↑ 전용</div>    // 768px 미만에서 숨김
<div className="md:hidden">모바일·초소형 전용</div>   // 768px 이상에서 숨김
<div className="max-lg:hidden">데스크탑↑ 전용</div>   // 1200px 미만에서 숨김
<div className="max-sm:hidden">모바일↑ 전용</div>     // 360px 미만에서 숨김

// ❌ 금지 — hidden은 베이스 클래스라 v4에서 충돌 발생
<div className="hidden md:block">태블릿↑ 전용</div>
```

### 반응형 타이포그래피 패턴

```tsx
// ✅ 올바른 패턴 — max-md:{mobile} {base}
// max-md:text-* 도 미디어쿼리 기반이므로 베이스보다 나중에 생성 → 모바일·초소형에서 우선 적용
<Text variant="body-18-r" mobileVariant="body-13-r">...</Text>
// → "max-md:text-body-13-r text-body-18-r"

// ❌ 금지 — text-body-13-r(베이스)이 더 늦게 생성되어 데스크톱에서도 적용됨
// → "text-body-13-r md:text-body-18-r"
```

> 상세 내용: `.claude/contexts/typography.md`

---

## flex-row-reverse 와 justify 방향 (필수)

> **`flex-row-reverse`에서 `justify-start/end`의 시각적 방향은 `flex-row`와 반대입니다.**
>
> `flex-row-reverse`는 주축 방향을 우→좌로 반전시키므로, "start"가 시각적 오른쪽,
> "end"가 시각적 왼쪽이 됩니다.

| `flex-direction` | `justify-start` 시각적 위치 | `justify-end` 시각적 위치 |
|---|---|---|
| `row` | 왼쪽 | 오른쪽 |
| `row-reverse` | **오른쪽** | **왼쪽** |

```tsx
// 패턴: 모바일은 아이콘이 텍스트 왼쪽, 데스크톱은 아이콘이 텍스트 오른쪽
// → 양쪽 모두 justify-end 사용 (flex-direction이 다르므로 시각적 결과가 반대)

// ✅ 올바른 패턴
<li className="flex flex-row-reverse md:flex-row justify-end gap-3">
  <span>텍스트</span>
  <div>아이콘</div>   {/* 모바일: 시각적 왼쪽 / 데스크톱: 시각적 오른쪽 */}
</li>

// ❌ 잘못된 패턴 — row-reverse에서 justify-start는 시각적 오른쪽
<li className="flex flex-row-reverse justify-start">...</li>
```

> 다중 행 텍스트 정렬은 `justify`와 별개입니다.
> span 내부 텍스트가 줄바꿈될 때의 정렬은 `text-left` / `text-right`로 별도 지정하세요.
>
> ```tsx
> <span className="text-left md:text-right">줄바꿈 가능한 긴 텍스트</span>
> ```

---

## 사용 예

```tsx
// ✅ 올바른 사용
<div className="bg-[var(--color-surface-warm)]">...</div>
<p className="text-[var(--color-brown-dark)]">...</p>
<span className="bg-[var(--color-tag)] text-white">...</span>
<section style={{ background: "var(--gradient-hero)" }}>...</section>

// ❌ 금지
<div className="bg-[#FFF8F2]">...</div>
<p className="text-[#5C4634]">...</p>
```

---

## Typography System

레퍼런스: `.claude/assets/screenshots/image-002.png`
구현 파일: `app/globals.css` (`@layer components`)
상세 내용: `.claude/contexts/typography.md`

## Design Assets

피그마 스크린샷 및 기획 이미지는 `.claude/assets/designs/`에 저장합니다.

### 메인 리디자인 Figma 5526:5772 전용 토큰

| 토큰 | 값 | 용도 |
| --- | --- | --- |
| `--color-home-review-bg` | `#FFDBAC` | 후기 섹션 배경 |
| `--color-home-step-border` | `#FFBB79` | 구독 단계 카드 테두리 |
| `--color-home-package-floor` | `#F6F2ED` | 패키지 사진 아래 그라디언트 |
| `--color-home-faq-bg` | `#F6F6F6` | FAQ 섹션 배경 |
| `--color-home-faq-active` | `#FFE3C6` | 펼친 FAQ 배경 |
| `--color-home-carousel-premium` | `#F29435` | 모바일 홈 캐러셀 프리미엄 카드 하단 그라디언트 |
| `--color-home-carousel-basic` | `#A3A970` | 모바일 홈 캐러셀 베이직 카드 하단 그라디언트 |
| `--color-home-carousel-standard` | `#7998C3` | 모바일 홈 캐러셀 스탠다드 카드 하단 그라디언트 |
| `--color-home-carousel-dot` | `#CFCFCF` | 모바일 홈 캐러셀 비활성 점 |
| `--color-home-carousel-dot-active` | `#43270B` | 모바일 홈 캐러셀 활성 점 |
| `--color-home-banner-highlight` | `#FFC363` | 모바일 단품 배너 강조 문구 |

제목 강조와 구독 섹션은 기존 `--color-text-discount`(`#EC7700`)를 재사용한다. 기존 후기 섹션 및 공용 푸터 토큰은 변경하지 않는다.

### 구독몰 패키지 비교표

| 토큰 | 값 | 용도 |
|---|---|---|
| `--color-subscription-compare-bg` | `#FFE7BD` | 비교표 외곽과 항목 열 배경 |
| `--color-subscription-compare-highlight` | `#F5F5F5` | 스탠다드 비교 열 배경 |
