import { buildMetadata } from "@/lib/seo";
import Routine from "@/services/app/page/routine";

export const metadata = buildMetadata({
  title: "내 순서 만들기",
  description:
    "피부 고민과 단계 수를 고르면 세안부터 크림까지 바르는 순서대로 상품을 놓아 드려요.",
  path: "/routine",
});

export default function Page() {
  return <Routine />;
}
