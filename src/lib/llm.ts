import "server-only";

const API_URL = "https://api.anthropic.com/v1/messages";

export function hasApiKey() {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

/** Claude에 요청하고 응답 텍스트에서 JSON 객체를 꺼낸다. */
export async function askJson<T>(system: string, user: string): Promise<T> {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY ?? "",
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
      max_tokens: 4000,
      system,
      messages: [{ role: "user", content: user }],
    }),
  });

  if (!res.ok) {
    throw new Error(`LLM 요청 실패 (${res.status})`);
  }

  const data = (await res.json()) as {
    content?: { type: string; text?: string }[];
  };
  const text = data.content?.find((c) => c.type === "text")?.text ?? "";
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("LLM 응답에서 JSON을 찾지 못했습니다.");
  }
  return JSON.parse(text.slice(start, end + 1)) as T;
}
