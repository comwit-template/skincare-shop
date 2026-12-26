"use client";
import { Suspense } from "react";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { RoutineBuilder } from "./builder";

export default function Routine() {
  return (
    <AppScreen>
      <main className="sr-routine">
        <Suspense
          fallback={
            <div className="shop-loading" role="status">
              루틴을 불러오는 중…
            </div>
          }
        >
          <RoutineBuilder />
        </Suspense>
      </main>
      <ShopFooter />
    </AppScreen>
  );
}
