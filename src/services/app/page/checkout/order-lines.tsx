"use client";
import { formatMoney, type CartView } from "@/lib/commerce";

/** 주문서의 상품과 배송비. 실제 주문서와 견본 주문서가 함께 쓴다. */
export function OrderLines({
  items,
  shippingFee,
}: Pick<CartView, "items" | "shippingFee">) {
  return (
    <>
      {items.map((line) => (
        <div
          key={line.skuId}
          className="flex items-center justify-between gap-4 border-t border-border pt-4"
        >
          {line.image && (
            <span className="sr-thumb">
              <img
                src={line.image.thumb ?? line.image.url}
                width={line.image.width}
                height={line.image.height}
                alt=""
              />
            </span>
          )}
          <span className="flex-1">
            {line.name}
            <small className="block text-muted-foreground">
              {line.optionLabel} × {line.quantity}
            </small>
          </span>
          <b>{formatMoney(line.unitPrice * line.quantity)}</b>
        </div>
      ))}
      <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
        배송비<b>{shippingFee ? formatMoney(shippingFee) : "무료"}</b>
      </div>
    </>
  );
}
