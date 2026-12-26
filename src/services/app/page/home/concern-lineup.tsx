"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import type { StorefrontView } from "@/lib/storefront";
import { ALL_PRODUCTS, buildRoutine, routineHref } from "@/lib/routine";
import { Lineup } from "@/services/app/_components/lineup";
import { useCatalog } from "@/services/app/state/catalog";

/** 피부 고민을 누르면 옆 수면 위에 바르는 순서가 바뀌어 놓인다. */
export function ConcernLineup({ home }: { home: StorefrontView }) {
  const products = useCatalog((s) => s.list.suspend(ALL_PRODUCTS)).data.items;
  const [picked, setPicked] = useState(home.concerns[0]?.name ?? "");
  const concern =
    home.concerns.find((item) => item.name === picked) ?? home.concerns[0];
  const steps = concern ? buildRoutine(home, products, concern.name, 4) : [];
  if (!concern || !steps.length) return null;
  return (
    <section className="sr-concerns" aria-label="피부 고민으로 고르기">
      <div className="sr-concerns-list">
        <h2>오늘 피부는 어때요?</h2>
        <ul>
          {home.concerns.map((item) => (
            <li key={item.name}>
              <Button
                variant="plain"
                size="none"
                aria-pressed={item === concern}
                onClick={() => setPicked(item.name)}
              >
                {item.name}
              </Button>
            </li>
          ))}
        </ul>
      </div>
      <div className="sr-concerns-water">
        <Lineup steps={steps} linked />
        <p>
          <span>{concern.text}</span>
          <Link href={routineHref(concern.name)} className="sr-more">
            단계별 상품 보기 <ArrowRight />
          </Link>
        </p>
      </div>
    </section>
  );
}
