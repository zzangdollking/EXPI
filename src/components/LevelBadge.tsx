import type { MatchLevel } from "@/types";

const STYLE: Record<MatchLevel, { label: string; className: string }> = {
  high: { label: "적합도 높음", className: "bg-brand-600 text-white" },
  medium: { label: "적합도 보통", className: "bg-brand-100 text-brand-700" },
  low: { label: "부족", className: "bg-gray-100 text-gray-500" },
};

export default function LevelBadge({ level }: { level: MatchLevel }) {
  const { label, className } = STYLE[level];
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>
      {label}
    </span>
  );
}
