"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatMoney } from "@/lib/commerce";
import { Alert } from "@/lib/components/ui/alert";
import { Button } from "@/lib/components/ui/button";
import {
  ALL_PRODUCTS,
  buildRoutine,
  ROUTINE_COUNTS,
  routineHref,
  type RoutineStep,
} from "@/lib/routine";
import { storefrontText as text } from "@/lib/ui-text";
import { usePageParams } from "@/lib/use-page-params";
import { Lineup } from "@/services/app/_components/lineup";
import { useCart } from "@/services/app/state/cart";
import { useCatalog } from "@/services/app/state/catalog";
import { useUser } from "@/services/app/state/user";
import { SwapPanel } from "./swap-panel";

/** 서버를 기다리지 않고 바로 바꾼다. 주소는 그대로 공유할 수 있다. */
const replaceUrl = (href: string) =>
  window.history.replaceState(null, "", href);

export function RoutineBuilder() {
  const params = usePageParams("/routine");
  const { home, products } = useCatalog((s) => ({
    home: s.home.suspend(),
    products: s.list.suspend(ALL_PRODUCTS),
  }));
  const cart = useCart((s) => ({
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const me = useUser((s) => s.me.data);
  // 고민을 바꾸면 바꿔 둔 단계도 처음으로 돌아간다.
  const [swapped, setSwapped] = useState<{
    concern: string;
    ids: Record<string, string>;
  }>({ concern: "", ids: {} });
  const [swapping, setSwapping] = useState<RoutineStep | null>(null);
  const [added, setAdded] = useState("");

  // 좁은 화면에서는 고른 고민이 줄의 가운데로 오게 한다.
  const row = useRef<HTMLDivElement>(null);
  const picked = params.get("concern");
  useEffect(() => {
    const el = row.current;
    const on = el?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (el && on)
      el.scrollLeft =
        on.offsetLeft - el.offsetLeft - (el.clientWidth - on.offsetWidth) / 2;
  }, [picked]);

  const { concerns = [] } = home.data ?? {};
  const concern = concerns.find((item) => item.name === picked) ?? concerns[0];
  if (!home.data || !concern) return <p className="shop-empty">{text.empty}</p>;

  const count =
    ROUTINE_COUNTS.find((n) => String(n) === params.get("steps")) ?? 4;
  const swaps = swapped.concern === concern.name ? swapped.ids : {};
  const steps = buildRoutine(
    home.data,
    products.data.items,
    concern.name,
    count,
    swaps,
  );
  const skuIds = steps.map((step) => step.sku.id);
  const total = steps.reduce((sum, step) => sum + step.sku.price, 0);

  return (
    <>
      <header className="sr-routine-head">
        <h1 className="shop-page-title">{text.pages.routine}</h1>
        <div
          ref={row}
          role="group"
          aria-label="피부 고민"
          className="sr-routine-concerns"
        >
          {concerns.map((item) => (
            <Button
              key={item.name}
              variant="plain"
              size="none"
              aria-pressed={item === concern}
              onClick={() => replaceUrl(routineHref(item.name, count))}
            >
              {item.name}
            </Button>
          ))}
        </div>
        <div role="group" aria-label="단계 수" className="sr-routine-counts">
          {ROUTINE_COUNTS.map((n) => (
            <Button
              key={n}
              variant="plain"
              size="none"
              aria-pressed={n === count}
              onClick={() => replaceUrl(routineHref(concern.name, n))}
            >
              {n}단계
            </Button>
          ))}
        </div>
      </header>
      <section className="sr-pool" aria-label={`${concern.name}, ${count}단계`}>
        <Lineup steps={steps} linked>
          {(step) => (
            <div className="sr-lineup-buy">
              <span>
                {step.sku.priceLabel} <small>{step.sku.optionLabel}</small>
              </span>
              {step.choices.length > 1 && (
                <Button
                  variant="plain"
                  size="none"
                  aria-label={`${step.name} 바꾸기`}
                  onClick={() => setSwapping(step)}
                >
                  바꾸기
                </Button>
              )}
            </div>
          )}
        </Lineup>
      </section>
      <div className="sr-routine-buy">
        <p>
          <span>{concern.text}</span>
          <strong>{formatMoney(total)}</strong>
        </p>
        {cart.error && <Alert tone="destructive">{cart.error}</Alert>}
        {!me ? (
          <Button size="lg" asChild>
            <Link href="/login">로그인하고 담기</Link>
          </Button>
        ) : added === skuIds.join() ? (
          <Button size="lg" variant="outline" asChild>
            <Link href="/cart">담았어요. 장바구니 보기</Link>
          </Button>
        ) : (
          <Button
            size="lg"
            disabled={cart.busy || !steps.length}
            onClick={async () => {
              if (await cart.actions.addAll(skuIds)) setAdded(skuIds.join());
            }}
          >
            {steps.length}개 한 번에 담기
          </Button>
        )}
      </div>
      <SwapPanel
        step={swapping}
        concern={concern.name}
        onClose={() => setSwapping(null)}
        onPick={(categoryId, productId) => {
          setSwapped({
            concern: concern.name,
            ids: { ...swaps, [categoryId]: productId },
          });
          setSwapping(null);
        }}
      />
    </>
  );
}
