import { useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";

import { useCartStore } from "@/stores/cartStore";

/**
 * Keeps the local bag in step with Shopify and, when a checkout completes
 * while the customer was away, sends them to the order-received page.
 */
export function useCartSync() {
  const syncCart = useCartStore((state) => state.syncCart);
  const justCompleted = useCartStore((state) => state.justCompleted);
  const acknowledgeCompletion = useCartStore((state) => state.acknowledgeCompletion);
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    void syncCart();
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") void syncCart();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [syncCart]);

  useEffect(() => {
    if (!justCompleted) return;
    acknowledgeCompletion();
    if (pathname !== "/order-received") void navigate({ to: "/order-received" });
  }, [justCompleted, acknowledgeCompletion, navigate, pathname]);
}
