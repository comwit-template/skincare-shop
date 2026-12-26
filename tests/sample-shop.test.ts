import { existsSync, readFileSync } from "node:fs";
import sharp from "sharp";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { productDetailSchema } from "@/lib/commerce";
import {
  sampleCart,
  sampleCatalog,
  sampleData,
  sampleOrders,
} from "@/lib/sample-shop";
import { buildRoutine, ROUTINE_COUNTS } from "@/lib/routine";
import { SETUP_PROMPT } from "@/lib/setup-prompt";
import { samplePhotos } from "../scripts/seed/catalog";

vi.mock("@/server/repository", () => ({}));

function browser(blocked = false) {
  const saved = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem(key: string, value: string) {
      if (blocked) throw new Error("storage is blocked");
      saved.set(key, value);
    },
  };
  vi.stubGlobal("window", { localStorage });
  vi.stubGlobal("localStorage", localStorage);
}
beforeEach(() => browser());
afterEach(() => vi.unstubAllGlobals());

const { products, categories, home } = sampleData;

it("links every banner, section, category and swatch to something that exists", async () => {
  const links = [
    "/products",
    "/routine",
    ...categories.map((category) => "/products?category=" + category.id),
    ...products.map((product) => "/products/" + product.id),
  ];
  for (const banner of home.banners) expect(links).toContain(banner.href);
  for (const section of home.collections)
    expect(section.products.length).toBeGreaterThan(0);
  for (const category of categories)
    expect(products.some((p) => p.categoryId === category.id)).toBe(true);
  for (const product of products) {
    const values = product.skus.flatMap((sku) =>
      sku.options.map((option) => option.value),
    );
    for (const { value, image } of product.detail.swatches) {
      expect(values).toContain(value);
      if (image) expect(product.images.map((i) => i.url)).toContain(image);
    }
  }
  expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
});

it("has every picture file and stays inside the limits of the admin form", () => {
  for (const file of Object.values(samplePhotos()))
    expect(existsSync(file), file).toBe(true);
  const absolute = JSON.stringify(products.map((p) => p.detail)).replaceAll(
    '"/sample/',
    '"https://assets.invalid/',
  );
  for (const detail of JSON.parse(absolute))
    expect(productDetailSchema.parse(detail)).toEqual(detail);
});

it("ties every concern, texture and routine step to products that can be bought", async () => {
  const { concerns, textures, routine } = home;
  const names = concerns.map((concern) => concern.name);
  for (const product of products) {
    for (const concern of product.detail.concerns)
      expect(names).toContain(concern);
    expect(textures.map((texture) => texture.name)).toContain(
      product.detail.texture,
    );
  }
  for (const { name } of textures) {
    const { items } = await sampleCatalog.findAll(
      { search: "", status: "", texture: name },
      { page: 1, limit: 50 },
    );
    expect(items.length, name).toBeGreaterThan(0);
  }
  for (const concern of names)
    for (const count of ROUTINE_COUNTS) {
      const steps = buildRoutine(home, products, concern, count);
      // 단계마다 고민에 맞는 상품이 있고, 순서는 홈에 적은 순서를 따른다.
      expect(steps.map((step) => step.categoryId)).toEqual(
        routine.filter((s) => s.from <= count).map((s) => s.categoryId),
      );
      for (const { product } of steps)
        expect(product.detail.concerns, `${concern} ${product.name}`).toContain(
          concern,
        );
    }
});

it("changes only the swapped step and skips a step that is sold out", () => {
  const [concern] = home.concerns;
  // 상품이 하나뿐인 가게에서도 바꾸기를 확인하도록 첫 단계에 상품을 하나 더 둔다.
  const [{ categoryId }] = home.routine;
  const first = products.find((product) => product.categoryId === categoryId)!;
  const other = { ...first, id: "other", detail: { ...first.detail } };
  const all = [...products, other];
  const before = buildRoutine(home, all, concern.name, 5);
  const step = before.find((s) => s.categoryId === categoryId)!;
  expect(step.choices).toContain(other);
  const after = buildRoutine(home, all, concern.name, 5, {
    [categoryId]: other.id,
  });
  expect(after.map((s) => s.product.id)).toEqual(
    before.map((s) => (s.categoryId === categoryId ? other.id : s.product.id)),
  );
  const soldOut = all.map((product) =>
    product.categoryId === categoryId
      ? {
          ...product,
          skus: product.skus.map((sku) => ({ ...sku, available: 0 })),
        }
      : product,
  );
  expect(
    buildRoutine(home, soldOut, concern.name, 5).map((s) => s.categoryId),
  ).not.toContain(categoryId);
});

it("uses each photo at the ratio of its place", async () => {
  for (const [url, file] of Object.entries(samplePhotos())) {
    const { width, height } = await sharp(file).metadata();
    expect(width! / height!, url).toBeCloseTo(
      url.includes("banner")
        ? url.includes("-m.")
          ? 3 / 4
          : 2.295
        : url.includes("texture")
          ? 1
          : 4 / 5,
      1,
    );
  }
});

it("filters by category and searches names without spaces", async () => {
  const find = async (search: string, categoryId?: string) =>
    (
      await sampleCatalog.findAll(
        { search, categoryId, status: "" },
        { page: 1, limit: 50 },
      )
    ).items;
  const [first] = products;
  expect((await find(first.name.replaceAll(" ", ""))).map((p) => p.id)).toEqual(
    [first.id],
  );
  expect(await find("", first.categoryId!)).toEqual(
    products.filter((p) => p.categoryId === first.categoryId),
  );
  expect(await sampleCatalog.find("없는 상품")).toBeNull();
});

it.each([
  ["saved", false],
  ["blocked", true],
])(
  "keeps the cart and orders in the browser when storage is %s",
  async (_name, blocked) => {
    browser(blocked);
    await sampleCart.setQuantity(products[0].skus[0].id, 2);
    const cart = await sampleCart.find();
    expect(cart.items).toMatchObject([
      { productId: products[0].id, quantity: 2, purchasable: true },
    ]);
    expect(cart.total).toBe(cart.subtotal + cart.shippingFee);
    await expect(
      sampleCart.setQuantity(products[0].skus[0].id, 1000),
    ).rejects.toThrow("까지 담을 수 있어요");

    const id = await sampleOrders.place();
    expect((await sampleCart.find()).items).toEqual([]);
    expect(await sampleOrders.find(id)).toMatchObject({
      total: cart.total,
      paymentLabel: "결제 없음",
      items: [{ name: products[0].name, quantity: 2 }],
    });
    await expect(sampleOrders.place()).rejects.toThrow("장바구니");
  },
);

it("shows the same setup message in the admin guide, README and AGENTS", () => {
  for (const file of ["README.md", "AGENTS.md"]) {
    // 인용 표시와 들여쓰기만 떼고 줄까지 비교한다.
    const text = readFileSync(file, "utf8").replaceAll(/^ *> ?/gm, "");
    expect(text, file).toContain(SETUP_PROMPT);
  }
  // 작업 화면의 입력칸에 그대로 들어간다. 채울 빈칸이 줄마다 하나씩 있어야 한다.
  expect(SETUP_PROMPT.length).toBeLessThanOrEqual(1000);
  const blanks = SETUP_PROMPT.split("\n").filter((line) => line.endsWith(":"));
  expect(blanks.length).toBeGreaterThanOrEqual(5);
  expect(blanks.length).toBeLessThanOrEqual(8);
});

it("keeps the dry five-step routine and replacement prices through sample checkout", async () => {
  const original = buildRoutine(home, products, "건조한 날", 5);
  expect(original.reduce((sum, step) => sum + step.sku.price, 0)).toBe(138000);
  const steps = buildRoutine(home, products, "건조한 날", 5, {
    essence: "mist-layer",
  });
  for (const { sku } of steps) await sampleCart.setQuantity(sku.id, 1);
  const order = await sampleOrders.find(await sampleOrders.place());
  expect(order).toMatchObject({
    total: 131000,
    shippingFee: 0,
    status: "sample",
    payment: null,
    shipment: null,
  });
  expect(order.items.map((item) => item.skuId).sort()).toEqual(
    steps.map((step) => step.sku.id).sort(),
  );
});
