import TrackedLink from "@/components/TrackedLink";

const FEATURES = [
  {
    no: "01",
    title: "나의 경험 짧게 적기",
    desc: "제목과 2~3문장이면 충분해요. 길게 쓰지 않아도 됩니다.",
  },
  {
    no: "02",
    title: "기업의 요구 역량 분석하기",
    desc: "채용 공고를 붙여넣으면 핵심 요구 역량과 그 근거 문장을 정리해요.",
  },
  {
    no: "03",
    title: "연결 결과 확인하기",
    desc: "어떤 경험이 어떤 역량의 근거가 되는지, 무엇이 부족한지 한눈에 봐요.",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-14">
      <section className="pt-6 text-center sm:pt-12">
        <p className="mb-3 text-sm font-semibold tracking-wide text-brand-600">EXPI</p>
        <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
          내 경험과 기업이 원하는 역량을
          <br />
          연결해 드려요
        </h1>
        <p className="mx-auto mt-4 max-w-md text-muted">
          경험 몇 줄과 채용 공고 하나면 됩니다. 5분 안에 어떤 경험을 내세울지 정리해 보세요.
        </p>
        <div className="mt-8 flex justify-center">
          <TrackedLink
            event="Click Start"
            href="/experiences"
            className="btn-primary px-6 py-3 text-base"
          >
            시작하기
          </TrackedLink>
        </div>
      </section>

      <section aria-label="핵심 기능" className="grid gap-4 sm:grid-cols-3">
        {FEATURES.map((f) => (
          <div key={f.no} className="card">
            <p className="text-sm font-semibold text-brand-600">{f.no}</p>
            <h2 className="mt-2 font-semibold">{f.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{f.desc}</p>
          </div>
        ))}
      </section>

      <p className="text-center text-xs text-muted">
        입력한 내용은 이 브라우저에만 저장되며, 분석을 위해서만 서버로 전송됩니다.
      </p>
    </div>
  );
}
