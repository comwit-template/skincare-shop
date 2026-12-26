"use client";
import { useMobile } from "@comwit/ui";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@/lib/components/ui/bottom-sheet";
import { Button } from "@/lib/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/lib/components/ui/dialog";
import { buyableSku, type RoutineStep } from "@/lib/routine";

/** 한 단계의 상품을 바꾸는 창. 휴대폰에서는 아래에서 올라온다. */
export function SwapPanel({
  step,
  concern,
  onPick,
  onClose,
}: {
  step: RoutineStep | null;
  concern: string;
  onPick(categoryId: string, productId: string): void;
  onClose(): void;
}) {
  const { isMobile } = useMobile();
  const title = step ? `${step.name} 바꾸기` : "";
  const list = step && (
    <ul className="sr-swap">
      {step.choices.map((product) => (
        <li key={product.id}>
          <Button
            variant="plain"
            size="none"
            aria-pressed={product.id === step.product.id}
            onClick={() => onPick(step.categoryId, product.id)}
          >
            <span className="sr-thumb">
              {product.images[0] && (
                <img
                  src={product.images[0].thumb ?? product.images[0].url}
                  width={product.images[0].width}
                  height={product.images[0].height}
                  alt=""
                />
              )}
            </span>
            <span>
              <b>{product.name}</b>
              <small>
                {[
                  buyableSku(product)?.optionLabel,
                  product.detail.texture,
                  product.detail.concerns.includes(concern) && concern,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </small>
            </span>
            <span>{buyableSku(product)?.priceLabel}</span>
          </Button>
        </li>
      ))}
    </ul>
  );
  const change = (open: boolean) => {
    if (!open) onClose();
  };
  return isMobile ? (
    <BottomSheet open={Boolean(step)} onOpenChange={change}>
      <BottomSheetContent aria-describedby={undefined}>
        <BottomSheetHeader>
          <BottomSheetTitle>{title}</BottomSheetTitle>
        </BottomSheetHeader>
        <div className="min-h-0 overflow-y-auto px-5 pb-6">{list}</div>
      </BottomSheetContent>
    </BottomSheet>
  ) : (
    <Dialog open={Boolean(step)} onOpenChange={change}>
      <DialogContent aria-describedby={undefined}>
        <DialogTitle>{title}</DialogTitle>
        {list}
      </DialogContent>
    </Dialog>
  );
}
