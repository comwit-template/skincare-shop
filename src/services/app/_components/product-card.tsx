"use client";

import Link from "next/link";
import type { ProductView } from "@/lib/commerce";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { Dip } from "./dip";

/**
 * 상품 카드(목록·홈 공용). `dip` 은 배너 끝에 걸쳐 물에 잠긴 모양이다.
 * 정식 상세 주소로 가는 평범한 `<Link>` 다 — 클릭 액션이 없다. 상세는 detail 모델의 `seed` 가 list 캐시에서 이 항목을 찾아
 * 바로 그린다(state.ai.md → Detail seed).
 */
export function ProductCard({
  product,
  dip,
}: {
  product: ProductView;
  dip?: boolean;
}) {
  const [image, second] = product.images;
  const soldOut = product.skus.every((sku) => !sku.active || !sku.available);
  return (
    <Link href={`/products/${product.id}`} className="sr-card">
      {dip ? (
        <Dip image={image} eager />
      ) : (
        <span className="sr-shot">
          {image && (
            <img
              src={image.thumb ?? image.url}
              width={image.width}
              height={image.height}
              alt=""
              loading="lazy"
              decoding="async"
            />
          )}
          {second && (
            <img
              className="sr-shot-scene"
              src={second.thumb ?? second.url}
              width={second.width}
              height={second.height}
              alt=""
              loading="lazy"
              decoding="async"
            />
          )}
        </span>
      )}
      <ProductName product={product} />
      <span className="sr-card-price">
        {product.skus[0]?.priceLabel ?? product.priceLabel}
        {soldOut ? (
          <small>품절</small>
        ) : (
          <small>{product.skus[0]?.options[0]?.value}</small>
        )}
      </span>
    </Link>
  );
}

/** 가는 영어 이름과 한글 이름. 영어 이름이 없으면 한글만 나온다. */
export function ProductName({ product }: { product: ProductView }) {
  return (
    <span className="sr-name">
      {product.detail.label && (
        <span className="sr-latin" aria-hidden="true">
          {product.detail.label}
        </span>
      )}
      <span>{product.name}</span>
    </span>
  );
}

/** ProductCard 와 같은 자리·크기의 뼈대. 목록·홈 Suspense fallback 이 쓴다. */
export function ProductCardBones() {
  return (
    <div aria-hidden>
      <Skeleton className="aspect-[4/5] w-full rounded-none" />
      <Skeleton className="mt-4 h-6 w-1/2" />
      <Skeleton className="mt-2 h-4 w-3/4" />
      <Skeleton className="mt-2 h-4 w-16" />
    </div>
  );
}
