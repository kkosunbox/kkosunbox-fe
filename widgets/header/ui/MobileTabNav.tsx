import Link from "next/link";

const TAB_ITEMS = [
  { href: "/", label: "홈" },
  { href: "/about", label: "꼬순박스 소개" },
  { href: "/subscribe", label: "정기구독" },
  { href: "/products", label: "스토어" },
  { href: "/support", label: "고객센터" },
] as const;

/** 모바일(<768px) 전용 가로 탭 메뉴 — 헤더 로고 행 아래에 붙는다. (Figma 6394:17261) */
export function MobileTabNav({ pathname }: { pathname: string }) {
  return (
    <div
      className="max-md:flex md:hidden h-[41px] items-start gap-[26px] overflow-x-auto border-y border-[var(--color-package-progress-track)] bg-white px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {TAB_ITEMS.map((item) => {
        const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`relative flex h-full shrink-0 items-start whitespace-nowrap pt-[9px] tracking-[-0.04em] ${
              isActive
                ? "text-body-14-b text-[var(--color-premium)]"
                : "text-body-14-m text-[var(--color-text)]"
            }`}
          >
            {item.label}
            {isActive && (
              <span
                className="absolute bottom-[5px] left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[var(--color-premium)]"
                aria-hidden="true"
              />
            )}
          </Link>
        );
      })}
    </div>
  );
}
