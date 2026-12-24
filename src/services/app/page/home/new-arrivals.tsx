"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ALL_PRODUCTS } from "@/lib/routine";
import { useCatalog } from "@/services/app/state/catalog";
import { storefrontText } from "@/lib/ui-text";
import { ProductCard } from "@/services/app/_components/product-card";

// 읽는 상태: useCatalog list(.suspend — 고민별 순서와 같은 캐시). 홈에 다시 오면 캐시로 바로 그린다.
// 카드는 평범한 링크 — 상세는 detail 의 `seed` 가 이 캐시에서 항목을 찾아 바로 그린다.
const SHOWN = 8;

export function NewArrivals() {
  const catalog = useCatalog((state) => ({
    list: state.list.suspend(ALL_PRODUCTS),
    home: state.home.suspend(),
  }));
  const list = catalog.list;

  if (list.isError)
    return <p className="mt-4 text-body text-destructive">{list.error}</p>;
  // 배너 끝에 걸친 상품은 되풀이하지 않는다.
  const { banners = [], collections = [] } = catalog.home.data ?? {};
  const above = banners.length ? (collections[0]?.products ?? []) : [];
  const items = list.data.items
    .filter((product) => !above.some(({ id }) => id === product.id))
    .slice(0, SHOWN);
  if (items.length === 0) return null;

  return (
    <section className="shop-section">
      <h2>{storefrontText.newArrivals}</h2>
      <ul className="shop-product-grid">
        {items.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
      {list.data.total > items.length && (
        <Link href="/products" className="sr-more sr-more-center">
          {list.data.total}개 모두 보기 <ArrowRight />
        </Link>
      )}
    </section>
  );
}
