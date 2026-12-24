import { buildMetadata } from "@/lib/seo";
import Products from "@/services/app/page/products";

export const metadata = buildMetadata({
  title: "전체 상품",
  description:
    "클렌저, 토너, 에센스, 세럼, 크림을 피부 고민과 제형으로 골라 보세요.",
  path: "/products",
});

export default function Page() {
  return <Products />;
}
