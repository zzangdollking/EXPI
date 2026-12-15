const STEPS = ["경험 작성", "요구 역량 분석", "연결 결과"];

export default function StepIndicator({ current }: { current: 1 | 2 | 3 }) {
  return (
    <ol className="mb-8 flex items-center gap-2 text-sm" aria-label="진행 단계">
      {STEPS.map((label, i) => {
        const step = i + 1;
        const done = step < current;
        const active = step === current;
        return (
          <li key={label} className="flex items-center gap-2" aria-current={active ? "step" : undefined}>
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                active || done ? "bg-brand-600 text-white" : "bg-line text-muted"
              }`}
            >
              {step}
            </span>
            <span className={active ? "font-medium text-ink" : "text-muted"}>{label}</span>
            {step < STEPS.length && <span className="mx-1 h-px w-5 bg-line" aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}
