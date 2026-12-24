import type { ImageAsset } from "@/lib/image";
import { cn } from "@/lib/utils/cn";

/**
 * 흰 바탕 상품 사진을 물에 반쯤 담근다. 수면 위는 그대로, 아래는 조금 어긋나고 넓어져 굴절돼 보인다.
 * 흰색은 곱하기로 지워지므로 뒤에 놓인 배너나 물빛이 유리 사이로 비친다.
 * 높이는 `--line`(위에서부터 수면까지)으로 정한다.
 */
export function Dip({
  image,
  eager,
  className,
}: {
  image: ImageAsset | undefined;
  eager?: boolean;
  className?: string;
}) {
  if (!image) return <span className={cn("sr-dip", className)} />;
  const photo = (
    <img
      src={image.thumb ?? image.url}
      width={image.width}
      height={image.height}
      alt=""
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
  return (
    <span className={cn("sr-dip", className)} aria-hidden="true">
      <span className="sr-dip-air">{photo}</span>
      <span className="sr-dip-water">{photo}</span>
      <i />
    </span>
  );
}
