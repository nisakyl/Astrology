// Where server code reaches the calculation engine.
// Local: uvicorn on port 8000. Vercel: the `engine` service on the same domain under /api/engine (see /vercel.json).
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
export const ENGINE_URL =
  process.env.ENGINE_URL ?? (vercelHost ? `https://${vercelHost}/api/engine` : "http://127.0.0.1:8000");
