# 엑스피 (EXPI)

나의 경험과 기업 요구 역량을 연결하는 서비스. (Next.js + Tailwind CSS)

## 실행

```bash
npm install
cp .env.example .env.local   # 선택: ANTHROPIC_API_KEY 입력
npm run dev
```

http://localhost:3000 에서 확인합니다.

- `ANTHROPIC_API_KEY`가 있으면 Claude로 분석합니다.
- 키가 없으면 키워드 기반 **데모 분석**으로 동작합니다. 화면에 데모 표시가 나오며 정확도는 낮습니다.
- 경험과 분석 결과는 브라우저 localStorage에만 저장됩니다. 서버에는 저장하지 않습니다.

## 폴더 구조

```
src/
├─ app/
│  ├─ layout.tsx, globals.css       공통 레이아웃, Tailwind 테마(블루 포인트)
│  ├─ page.tsx                      랜딩
│  ├─ experiences/page.tsx          경험 작성·목록
│  ├─ analyze/page.tsx              공고 입력 → 요구 역량 확인 → 연결
│  ├─ result/[id]/page.tsx          연결 분석 결과
│  └─ api/
│     ├─ competencies/route.ts      공고 → 요구 역량 추출
│     └─ match/route.ts             경험 ↔ 요구 역량 연결
├─ components/                      Header, StepIndicator, ExperienceForm, CompetencyEditor, LevelBadge
├─ lib/                             storage(localStorage 훅), llm(API 호출), demo(키워드 분석)
└─ types/index.ts                   공용 타입
```
