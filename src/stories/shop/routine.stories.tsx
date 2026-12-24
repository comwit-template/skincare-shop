/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import TopLevelLayout from "@/app/(app)/(top-level)/layout";
import { buildRoutine } from "@/lib/routine";
import { sampleData } from "@/lib/sample-shop";
import Routine from "@/services/app/page/routine";
import { sampleStore } from "../fixtures";

const { home, products } = sampleData;
const [concern] = home.concerns;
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
  play: async ({ canvasElement }) => {
    const step = buildRoutine(home, products, concern.name, 4).find(
      ({ choices }) => choices.length > 1,
    )!;
    const other = step.choices.find(({ id }) => id !== step.product.id)!;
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
