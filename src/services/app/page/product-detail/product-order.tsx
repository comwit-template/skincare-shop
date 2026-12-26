"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ProductView } from "@/lib/commerce";
import { ALL_PRODUCTS, buildRoutine, routineHref } from "@/lib/routine";
import { Lineup } from "@/services/app/_components/lineup";
import { useCatalog } from "@/services/app/state/catalog";

/** 이 상품이 몇 번째인지, 앞뒤로 무엇을 바르는지 한 줄로 놓는다. */
export function ProductOrder({ product }: { product: ProductView }) {
  const { home, list } = useCatalog((s) => ({
    home: s.home.suspend(),
    list: s.list.suspend(ALL_PRODUCTS),
  }));
  const [concern] = product.detail.concerns;
  if (!home.data || !concern || !product.categoryId) return null;
  const steps = buildRoutine(home.data, list.data.items, concern, 5, {
    [product.categoryId]: product.id,
  });
  const at = steps.findIndex((step) => step.product.id === product.id);
  if (at < 0 || steps.length < 2) return null;
  return (
    <section className="sr-order">
      <h2>
        {steps.length}단계 루틴 중 {at + 1}번째
      </h2>
      <Lineup steps={steps} linked currentId={product.id} />
      <Link href={routineHref(concern, 5)} className="sr-more">
        {concern} 추천 루틴 보기 <ArrowRight />
      </Link>
    </section>
  );
}
