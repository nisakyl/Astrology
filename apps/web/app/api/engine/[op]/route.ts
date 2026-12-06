// Proxies chart, transits and calendar requests to the Python engine (services/engine).
const ENGINE_URL = process.env.ENGINE_URL ?? "http://127.0.0.1:8000";
const OPS = new Set(["chart", "transits", "calendar"]);

export async function POST(request: Request, ctx: RouteContext<"/api/engine/[op]">) {
  const { op } = await ctx.params;
  if (!OPS.has(op)) return Response.json({ error: "unknown operation" }, { status: 404 });
  try {
    const res = await fetch(`${ENGINE_URL}/${op}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: await request.text(),
      cache: "no-store",
    });
    return new Response(await res.text(), { status: res.status, headers: { "content-type": "application/json" } });
  } catch {
    return Response.json({ error: "engine unreachable" }, { status: 503 });
  }
}
