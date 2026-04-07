export const runtime = "edge";

export async function POST(req: Request) {
  const { messages, model, apiKey } = await req.json();

  if (!apiKey) {
    return new Response("API key required", { status: 401 });
  }

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://throughthink.chat",
      "X-Title": "Throughthink Chat",
    },
    body: JSON.stringify({
      model: model || "openai/gpt-4o-mini",
      messages,
      stream: true,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    return new Response(errorText, { status: response.status });
  }

  return new Response(response.body, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
