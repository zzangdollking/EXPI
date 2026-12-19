"use client";

import mixpanel from "mixpanel-browser";

const TOKEN = process.env.NEXT_PUBLIC_MIXPANEL_TOKEN;

let initialized = false;

/** 토큰이 없으면 추적을 하지 않는다. (로컬 개발, 토큰 미설정 환경) */
export function initAnalytics() {
  if (initialized || !TOKEN || typeof window === "undefined") return;
  mixpanel.init(TOKEN, {
    autocapture: false,
    track_pageview: false, // 페이지뷰는 라우트 변경에 맞춰 직접 보낸다.
    persistence: "localStorage",
    ip: false,
  });
  initialized = true;
}

/**
 * 이벤트 이름 목록. 경험·공고 같은 사용자 입력 내용은 절대 속성에 넣지 않는다.
 * 개수, 모드 같은 메타데이터만 보낸다.
 */
export type AnalyticsEvent =
  | "Page View"
  | "Click Start"
  | "Save Experience"
  | "Click Go Analyze"
  | "Extract Competencies"
  | "Run Match"
  | "View Result"
  | "Click Analyze Another"
  | "Delete Result";

export function track(event: AnalyticsEvent, props?: Record<string, string | number | boolean>) {
  if (!initialized) return;
  try {
    mixpanel.track(event, props);
  } catch {
    // 추적 실패가 앱 동작에 영향을 주면 안 된다.
  }
}

/** /result/<id> 처럼 사용자별로 달라지는 경로는 하나로 묶어서 보낸다. */
export function normalizePath(pathname: string) {
  return pathname.replace(/^\/result\/[^/]+/, "/result/[id]");
}
