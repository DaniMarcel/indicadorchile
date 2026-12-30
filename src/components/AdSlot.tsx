"use client";

import { useEffect, useRef } from "react";
import { ADSENSE_ID } from "@/lib/config/site";
import styles from "./AdSlot.module.css";

export type AdSlotPlacement = "below-answer" | "in-content" | "sidebar" | "pre-footer";

interface AdSlotProps {
  placement: AdSlotPlacement;
  slotId?: string;
}

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

export function AdSlot({ placement, slotId }: AdSlotProps) {
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!ADSENSE_ID || pushedRef.current) return;
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      pushedRef.current = true;
    } catch {
      // AdSense script not yet ready or blocked by browser extension
    }
  }, []);

  // Zero rendered markup and zero wasted vertical space when NEXT_PUBLIC_ADSENSE_ID is unset
  if (!ADSENSE_ID) {
    return null;
  }

  const sizeClass =
    placement === "below-answer"
      ? styles.belowAnswer
      : placement === "sidebar"
        ? styles.sidebar
        : placement === "pre-footer"
          ? styles.preFooter
          : styles.inContent;

  return (
    <aside
      aria-label="Publicidad"
      className={`${styles.wrapper} ${sizeClass} no-print`}
    >
      <span className={styles.label}>Publicidad</span>
      <ins
        className="adsbygoogle"
        style={{ display: "block", width: "100%" }}
        data-ad-client={ADSENSE_ID}
        {...(slotId ? { "data-ad-slot": slotId } : {})}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
