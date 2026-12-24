import type { ProductView, SkuView } from "@/lib/commerce";
import type { StorefrontView } from "@/lib/storefront";

/** 고를 수 있는 단계 수. */
export const ROUTINE_COUNTS = [3, 4, 5] as const;

/** 순서를 만들 때 쓰는 전체 상품. 홈, 상세, 순서 화면이 같은 캐시를 쓴다. */
export const ALL_PRODUCTS = {
  filter: { search: "", status: "" },
  pageable: { page: 1, limit: 100 },
};

export const routineHref = (concern: string, count = 4) =>
  `/routine?${new URLSearchParams({ concern, steps: String(count) })}`;

/** 가장 작은 용량부터, 지금 살 수 있는 것을 고른다. */
export const buyableSku = (product: ProductView): SkuView | undefined =>
  product.skus.find((sku) => sku.active && sku.available > 0);

export type RoutineStep = {
  categoryId: string;
  name: string;
  product: ProductView;
  sku: SkuView;
  /** 이 단계에서 바꿀 수 있는 상품. 고민에 맞는 것이 앞에 온다. */
  choices: ProductView[];
};

/**
 * 고민과 단계 수로 바르는 순서를 만든다. 단계마다 고민에 맞는 첫 상품을 놓고, 없으면 그 단계의 첫 상품을 놓는다.
 * `swaps` 는 손님이 바꾼 단계(카테고리 id → 상품 id)다. 살 수 있는 상품이 없는 단계는 건너뛴다.
 */
export function buildRoutine(
  { routine, categories }: Pick<StorefrontView, "routine" | "categories">,
  products: ProductView[],
  concern: string,
  count: number,
  swaps: Record<string, string> = {},
): RoutineStep[] {
  return routine
    .filter((step) => step.from <= count)
    .flatMap(({ categoryId }) => {
      const matches = (product: ProductView) =>
        product.detail.concerns.includes(concern);
      const choices = products
        .filter((p) => p.categoryId === categoryId && buyableSku(p))
        .sort((a, b) => Number(matches(b)) - Number(matches(a)));
      const product =
        choices.find((p) => p.id === swaps[categoryId]) ?? choices[0];
      const sku = product && buyableSku(product);
      if (!sku) return [];
      return {
        categoryId,
        name: categories.find((c) => c.id === categoryId)?.name ?? "",
        product,
        sku,
        choices,
      };
    });
}
