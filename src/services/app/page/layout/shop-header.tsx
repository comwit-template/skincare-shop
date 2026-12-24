"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search, ShoppingBag, UserRound } from "lucide-react";
import { useMobile } from "@comwit/ui";
import { Button } from "@/lib/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/lib/components/ui/dialog";
import { Input } from "@/lib/components/ui/input";
import { shopInfo } from "@/lib/shop-info";
import { storefrontText as text } from "@/lib/ui-text";
import { useHydrated } from "@/lib/use-hydrated";
import { useCart } from "@/services/app/state/cart";
import { useCatalog } from "@/services/app/state/catalog";
import { useUser } from "@/services/app/state/user";

// Non-tab desktop routes have no mobile back bar. Keep their navigation in the group.
export function DesktopShopNavigation() {
  const { isMobile, detected } = useMobile();
  return detected && !isMobile ? <StoreNavigation showMenu /> : null;
}

export function ShopHeader() {
  const { isMobile } = useMobile();
  return <StoreNavigation showMenu={!isMobile} />;
}

function StoreNavigation({ showMenu }: { showMenu: boolean }) {
  return (
    <header className="shop-header">
      {showMenu ? <Menu /> : <SearchButton />}
      <Link href="/" className="shop-wordmark sr-latin">
        {shopInfo.wordmark}
      </Link>
      <div className="sr-tools">
        {showMenu && (
          <>
            <Link href="/routine" className="sr-tools-text">
              내 순서 만들기
            </Link>
            <SearchButton />
            <Link href="/account" aria-label="내 계정">
              <UserRound />
            </Link>
          </>
        )}
        <CartLink />
      </div>
    </header>
  );
}

function Menu() {
  const home = useCatalog((s) => s.home.load()).data;
  return (
    <nav aria-label="쇼핑 메뉴">
      <Link href="/products">전체</Link>
      {home?.categories?.map((category) => (
        <Link key={category.id} href={`/products?category=${category.id}`}>
          {category.name}
        </Link>
      ))}
    </nav>
  );
}

function CartLink() {
  const me = useUser((s) => s.me?.data);
  const cart = useCart((s) => (me ? s.cart.load(me.id) : s.cart)?.data);
  const hydrated = useHydrated();
  const count = !hydrated
    ? 0
    : (cart?.items?.reduce((sum, line) => sum + line.quantity, 0) ?? 0);
  return (
    <Link href="/cart" aria-label={count ? `장바구니 ${count}개` : "장바구니"}>
      <ShoppingBag />
      {count > 0 && <b>{count}</b>}
    </Link>
  );
}

function SearchButton() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  return (
    <>
      <Button
        variant="plain"
        size="none"
        className="sr-search-button"
        aria-label={text.searchProducts}
        onClick={() => setOpen(true)}
      >
        <Search />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent aria-describedby={undefined} className="sr-search">
          <DialogTitle>{text.searchProducts}</DialogTitle>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const query = String(
                new FormData(event.currentTarget).get("search") ?? "",
              ).trim();
              setOpen(false);
              router.push(
                query
                  ? "/products?search=" + encodeURIComponent(query)
                  : "/products",
              );
            }}
          >
            <Input
              bare
              name="search"
              autoFocus
              maxLength={120}
              aria-label={text.searchProducts}
              placeholder="토너, 세럼, 크림"
            />
            <Button
              variant="plain"
              size="none"
              type="submit"
              aria-label={text.search}
            >
              <Search />
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
