"use client";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { RoutineStep } from "@/lib/routine";
import { Dip } from "./dip";

/** 바르는 순서대로 한 줄로 물에 담가 놓은 상품들. 순서가 바뀌면 새로 놓인 것만 가라앉는다. */
export function Lineup({
  steps,
  linked,
  currentId,
  children,
}: {
  steps: RoutineStep[];
  /** 누르면 상품으로 간다. */
  linked?: boolean;
  /** 지금 보고 있는 상품. 나머지는 옅게 둔다. */
  currentId?: string;
  children?(step: RoutineStep): ReactNode;
}) {
  return (
    <ol
      className="sr-lineup"
      style={{ "--count": steps.length } as CSSProperties}
      data-focused={currentId ? true : undefined}
    >
      {steps.map((step) => {
        const { product, name } = step;
        const body = (
          <>
            <Dip key={product.id} image={product.images[0]} />
            <small>{name}</small>
            <b>{product.name}</b>
          </>
        );
        return (
          <li
            key={step.categoryId}
            aria-current={product.id === currentId ? "step" : undefined}
          >
            {linked && product.id !== currentId ? (
              <Link href={`/products/${product.id}`}>{body}</Link>
            ) : (
              <div>{body}</div>
            )}
            {children?.(step)}
          </li>
        );
      })}
    </ol>
  );
}
