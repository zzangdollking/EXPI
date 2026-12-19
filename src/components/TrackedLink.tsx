"use client";

import Link from "next/link";
import { track, type AnalyticsEvent } from "@/lib/analytics";

type Props = Omit<React.ComponentProps<typeof Link>, "onClick"> & {
  event: AnalyticsEvent;
};

/** 클릭 시 Mixpanel 이벤트를 보내는 Link. 서버 컴포넌트에서도 쓸 수 있다. */
export default function TrackedLink({ event, ...props }: Props) {
  return <Link {...props} onClick={() => track(event)} />;
}
