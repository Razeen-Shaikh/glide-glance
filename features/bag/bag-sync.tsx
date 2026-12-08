"use client";

import { useEffect, useRef } from "react";

/** Merges the guest cart/wishlist onto the signed-in user once per page load. */
export function BagSync() {
  const ran = useRef(false);
  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    void fetch("/api/account").then(async (response) => {
      if (response.ok) await fetch("/api/cart/merge", { method: "POST" });
    });
  }, []);
  return null;
}
