/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import TopLevelLayout from "@/app/(app)/(top-level)/layout";
import { buildRoutine } from "@/lib/routine";
import { sampleData } from "@/lib/sample-shop";
import Routine from "@/services/app/page/routine";
import { sampleStore } from "../fixtures";

const { home } = sampleData;
const [concern] = home.concerns;
// 상품을 줄여도 바꾸기를 볼 수 있게 첫 단계에 상품을 하나 더 둔다.
const first = sampleData.products.find(
  (product) => product.categoryId === home.routine[0].categoryId,
)!;
const other = { ...first, id: "routine-other", name: "바꿔 볼 상품" };
const products = [...sampleStore.products, other];
const meta = {
  title: "쇼핑몰/내 순서 만들기",
  parameters: {
    nextjs: { navigation: { pathname: "/routine", query: { steps: "4" } } },
    apiMock: { data: sampleStore },
  },
  render: () => (
    <TopLevelLayout>
      <Routine />
    </TopLevelLayout>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Sample: Story = { name: "견본 상점" };
export const Swap: Story = {
  name: "한 단계 바꾸기",
  parameters: { apiMock: { data: { ...sampleStore, products } } },
  play: async ({ canvasElement }) => {
    const [step] = buildRoutine(home, products, concern.name, 4);
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole("button", { name: `${step.name} 바꾸기` }),
    );
    const dialog = within(
      await within(canvasElement.ownerDocument.body).findByRole("dialog"),
    );
    await userEvent.click(
      dialog.getByRole("button", { name: new RegExp(other.name) }),
    );
    await expect(await canvas.findByText(other.name)).toBeVisible();
    await expect(canvas.queryByText(step.product.name)).toBeNull();
  },
};
export const Empty: Story = {
  name: "등록 콘텐츠 없음",
  parameters: { apiMock: { mode: "empty" } },
};
