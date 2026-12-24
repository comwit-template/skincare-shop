"use client";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { BannerRail } from "./banner-rail";
import { ConcernLineup } from "./concern-lineup";
import { useCatalog } from "@/services/app/state/catalog";
import { ProductCard } from "@/services/app/_components/product-card";
import { ShopFooter } from "@/services/app/_components/shop-footer";

/** 배너 끝에 걸쳐 놓는 상품 수. 나머지는 아래 진열과 전체 상품에서 보여 준다. */
const DIPPED = 4;

export function HomeContent({ newArrivals }: { newArrivals: ReactNode }) {
  const home = useCatalog((s) => s.home.suspend()).data;
  if (!home) return null;
  const { banners, textures = [], concerns = [], categories } = home;
  // 배너가 있으면 첫 번째 진열을 배너 아래 끝에 담근다.
  const dipped = banners.length > 0 ? home.collections[0] : undefined;
  const collections = dipped ? home.collections.slice(1) : home.collections;
  return (
    <main className="shop-home">
      {banners.length > 0 && <BannerRail banners={banners} />}
      {dipped && (
        <section className="sr-dipped" aria-label={dipped.title}>
          <ul>
            {dipped.products.slice(0, DIPPED).map((product) => (
              <li key={product.id}>
                <ProductCard product={product} dip />
              </li>
            ))}
          </ul>
        </section>
      )}
      {categories.length > 0 && (
        <nav aria-label="상품 카테고리" className="shop-categories">
          {categories.map((category) => (
            <Link key={category.id} href={`/products?category=${category.id}`}>
              {category.image && (
                <img
                  src={category.image.thumb ?? category.image.url}
                  width={category.image.width}
                  height={category.image.height}
                  alt=""
                />
              )}
              {category.name}
            </Link>
          ))}
        </nav>
      )}
      {concerns.length > 0 && (
        <Suspense fallback={<div className="sr-concerns" aria-busy="true" />}>
          <ConcernLineup home={home} />
        </Suspense>
      )}
      {textures.length > 0 && (
        <section className="sr-textures" aria-label="제형으로 고르기">
          <h2>제형으로 고르기</h2>
          <ul>
            {textures.map(({ name, image }) => (
              <li key={name}>
                <Link href={"/products?texture=" + encodeURIComponent(name)}>
                  <img
                    src={image.thumb ?? image.url}
                    width={image.width}
                    height={image.height}
                    alt=""
                    loading="lazy"
                  />
                  <span>{name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {collections.map((collection, index) => (
        <section
          key={collection.title + index}
          className="shop-section sr-collection"
          data-photo={collection.image ? true : undefined}
        >
          {collection.image && (
            <img
              className="sr-collection-photo"
              src={collection.image.url}
              width={collection.image.width}
              height={collection.image.height}
              alt=""
              loading="lazy"
            />
          )}
          <div>
            <h2>{collection.title}</h2>
            <ul className="shop-product-grid">
              {collection.products.map((product) => (
                <li key={product.id}>
                  <ProductCard product={product} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
      {newArrivals}
      <ShopFooter />
    </main>
  );
}
