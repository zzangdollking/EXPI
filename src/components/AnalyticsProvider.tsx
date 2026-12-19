"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { initAnalytics, normalizePath, track } from "@/lib/analytics";

/** 앱 시작 시 Mixpanel을 초기화하고, 경로가 바뀔 때마다 페이지뷰를 보낸다. */
export default function AnalyticsProvider() {
  const pathname = usePathname();

  useEffect(() => {
    initAnalytics();
    track("Page View", { path: normalizePath(pathname) });
  }, [pathname]);

  return null;
}
