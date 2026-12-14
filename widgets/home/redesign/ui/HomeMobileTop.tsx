"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { PACKAGES, type PackageTier } from "@/entities/package";
import { HIGH_IMAGE_QUALITY } from "@/shared/config/imageQuality";
import { BREAKPOINT_MD_PX } from "@/shared/config/breakpoints";
import premiumPhoto from "../assets/mobile-package-premium.jpg";
import basicPhoto from "../assets/mobile-package-basic.jpg";
import standardPhoto from "../assets/mobile-package-standard.jpg";
import subscribeBanner from "../assets/mobile-subscribe-banner.jpg";
import truck from "../assets/mobile-delivery-truck.svg";
import styles from "./HomeMobileTop.module.css";

/** 시안(Figma 6394:16519) 노출 순서 — 프리미엄 → 베이직 → 스탠다드 */
const CAROUSEL_TIERS: ReadonlyArray<{ tier: PackageTier; photo: StaticImageData }> = [
  { tier: "Premium", photo: premiumPhoto },
  { tier: "Basic", photo: basicPhoto },
  { tier: "Standard", photo: standardPhoto },
];
const CARDS = CAROUSEL_TIERS.map(({ tier, photo }) => {
  const pkg = PACKAGES.find((item) => item.tier === tier)!;
  return { tier, photo, name: pkg.name.replace(/ BOX$/, ""), contents: pkg.contents.join(" ") };
});
/** 이 섹션은 <768px 에서만 보인다. 그 이상에서는 가장 작은 이미지만 받게 한다. */
const MOBILE_ONLY = `(min-width: ${BREAKPOINT_MD_PX}px) 1px`;

/** 모바일(<768px) 홈 최상단 — 패키지 카드 캐러셀 + 구독 할인 배너. */
export default function HomeMobileTop() {
  const trackRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  function cardOffset(index: number) {
    const track = trackRef.current;
    const card = track?.children[index] as HTMLElement | undefined;
    const first = track?.children[0] as HTMLElement | undefined;
    return card && first ? card.offsetLeft - first.offsetLeft : 0;
  }
  function handleScroll() {
    const track = trackRef.current;
    if (!track) return;
    // 마지막 카드는 끝까지 스크롤해도 왼쪽 정렬 위치에 닿지 못할 수 있어 끝 도달을 따로 본다.
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 1) { setActive(CARDS.length - 1); return; }
    let nearest = 0;
    for (let index = 1; index < CARDS.length; index += 1) {
      if (Math.abs(cardOffset(index) - track.scrollLeft) < Math.abs(cardOffset(nearest) - track.scrollLeft)) nearest = index;
    }
    setActive(nearest);
  }
  function scrollToCard(index: number) {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    trackRef.current?.scrollTo({ left: cardOffset(index), behavior: reduceMotion ? "auto" : "smooth" });
  }

  return (
    <section className={styles.top} aria-label="정기구독 패키지">
      <ul ref={trackRef} className={styles.track} onScroll={handleScroll}>
        {CARDS.map((card, index) => (
          <li key={card.tier}>
            <Link href={`/subscribe?tier=${card.tier}`} className={styles.card} data-tier={card.tier}>
              <Image
                src={card.photo}
                alt=""
                fill
                priority={index === 0}
                quality={HIGH_IMAGE_QUALITY}
                sizes={`${MOBILE_ONLY}, 300px`}
              />
              <span className={styles.cardCopy}>
                <span className={styles.cardTitle}>
                  <strong>{card.name}</strong>
                  <span className={styles.chip}><Image src={truck} alt="" width={16} height={16} />무료배송</span>
                </span>
                <span className={styles.cardContents}>{card.contents}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className={styles.dots} role="group" aria-label="패키지 카드 이동">
        {CARDS.map((card, index) => (
          <button
            key={card.tier}
            type="button"
            aria-label={`${card.name} 보기`}
            aria-current={active === index}
            onClick={() => scrollToCard(index)}
          />
        ))}
      </div>
      <Link href="/subscribe?tier=Standard" className={styles.banner}>
        <Image
          src={subscribeBanner}
          alt="꼬순박스 구독하면 15% 할인 — 매달 맛있는 간식이 집 앞으로 찾아가요!"
          quality={HIGH_IMAGE_QUALITY}
          sizes={`${MOBILE_ONLY}, calc(100vw - 32px)`}
        />
      </Link>
    </section>
  );
}
