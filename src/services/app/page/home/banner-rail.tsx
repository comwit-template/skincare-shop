"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import { storefrontText as text } from "@/lib/ui-text";
import type { StorefrontView } from "@/lib/storefront";

const AUTO_MS = 6500;
/** 짧은 영어 제목은 화면 폭만큼 크게 놓는다. 한글이나 긴 제목은 읽기 좋은 크기로 둔다. */
const isMark = (title: string) => /^[\x20-\x7e]{1,12}$/.test(title);

export function BannerRail({
  banners,
}: {
  banners: StorefrontView["banners"];
}) {
  const rail = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  // 손님이 한 번이라도 직접 넘기면 저절로 넘기지 않는다.
  const [auto, setAuto] = useState(true);
  const current = Math.min(index, banners.length - 1);
  function step(direction: number) {
    const el = rail.current;
    if (!el?.clientWidth) return;
    const next = (current + direction + banners.length) % banners.length;
    el.scrollTo({
      left: next * el.clientWidth,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  useEffect(() => {
    if (
      !auto ||
      banners.length < 2 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = window.setTimeout(() => {
      if (!document.hidden) step(1);
    }, AUTO_MS);
    return () => window.clearTimeout(timer);
  });
  return (
    <section
      aria-label={text.banners}
      className="sr-hero"
      onPointerDown={() => setAuto(false)}
      onFocus={() => setAuto(false)}
    >
      <div
        className="shop-banners"
        ref={rail}
        onScroll={(event) => {
          const el = event.currentTarget;
          if (el.clientWidth)
            setIndex(Math.max(0, Math.round(el.scrollLeft / el.clientWidth)));
        }}
      >
        {banners.map((banner, i) => (
          <Link
            key={banner.image.url + i}
            href={banner.href}
            className="shop-banner"
            data-current={i === current || undefined}
            style={{ background: banner.color }}
          >
            <picture>
              {banner.mobileImage && (
                <source
                  media="(max-width: 768px)"
                  srcSet={banner.mobileImage.url}
                  width={banner.mobileImage.width}
                  height={banner.mobileImage.height}
                />
              )}
              <img
                src={banner.image.url}
                width={banner.image.width}
                height={banner.image.height}
                alt={banner.title ? "" : banner.alt}
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : "auto"}
              />
            </picture>
            {banner.title && (
              <span className="shop-banner-text">
                <strong
                  className={isMark(banner.title) ? "sr-latin" : undefined}
                  data-mark={isMark(banner.title) || undefined}
                >
                  {banner.title}
                </strong>
                {banner.text && (
                  <span
                    className={
                      banner.href === "/routine" ? "sr-routine-link" : undefined
                    }
                  >
                    {banner.text}
                    {banner.href === "/routine" && (
                      <ArrowRight aria-hidden="true" />
                    )}
                  </span>
                )}
              </span>
            )}
          </Link>
        ))}
      </div>
      {banners.length > 1 && (
        <div className="sr-hero-nav">
          <Button
            variant="plain"
            size="none"
            aria-label={text.previousBanner}
            onClick={() => step(-1)}
          >
            <ArrowLeft />
          </Button>
          <span aria-live={auto ? "off" : "polite"}>
            {current + 1} / {banners.length}
          </span>
          <Button
            variant="plain"
            size="none"
            aria-label={text.nextBanner}
            onClick={() => step(1)}
          >
            <ArrowRight />
          </Button>
        </div>
      )}
    </section>
  );
}
