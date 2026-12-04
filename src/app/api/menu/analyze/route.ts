import { MenuVisionService } from "@/services/menu-vision";
import { MockMenuVisionProvider } from "@/services/providers/mock-menu-vision";
import { foodKnowledgeService } from "@/services/food-knowledge";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** ~1.5MB JSON body — enough for a compressed menu photo, blocks huge uploads. */
const MAX_BODY_BYTES = 1_500_000;
/** Soft per-IP rate limit for analyze POST (in-memory; best-effort on one instance). */
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 30;

const hits = new Map<string, { count: number; resetAt: number }>();

function clientKey(req: Request): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "anonymous"
  );
}

function rateLimited(key: string): boolean {
  const now = Date.now();
  const row = hits.get(key);
  if (!row || now >= row.resetAt) {
    hits.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  row.count += 1;
  return row.count > RATE_LIMIT_MAX;
}

function jsonError(status: number, error: string) {
  return NextResponse.json(
    { error },
    { status, headers: { "Cache-Control": "private, no-store" } },
  );
}

/**
 * Public demo path: always mock analysis.
 * Paid OpenAI Vision is never invoked here, even if OPENAI_API_KEY is set —
 * unauthenticated callers must not be able to rack up third-party charges.
 */
export async function POST(req: Request) {
  try {
    if (rateLimited(clientKey(req))) {
      return jsonError(429, "Too many requests. Try again shortly.");
    }

    const contentLength = Number(req.headers.get("content-length") || "0");
    if (contentLength > MAX_BODY_BYTES) {
      return jsonError(413, "Request too large.");
    }

    const raw = await req.text();
    if (raw.length > MAX_BODY_BYTES) {
      return jsonError(413, "Request too large.");
    }

    let body: { imageBase64?: string; useSample?: boolean };
    try {
      body = JSON.parse(raw || "{}") as {
        imageBase64?: string;
        useSample?: boolean;
      };
    } catch {
      return jsonError(400, "Invalid JSON body.");
    }

    if (body.imageBase64 && body.imageBase64.length > MAX_BODY_BYTES) {
      return jsonError(413, "Image payload too large.");
    }

    // Intentionally ignore MenuVisionService.create() (which may select OpenAI).
    // Mock Mode is the only provider exposed on this public route.
    const service = new MenuVisionService(new MockMenuVisionProvider());

    const analysis = await service.analyze({
      imageBase64: body.imageBase64,
      useSample: body.useSample ?? !body.imageBase64,
    });
    analysis.items = analysis.items.map((item) => foodKnowledgeService.enrich(item));

    return NextResponse.json(
      {
        analysis,
        provider: "mock",
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return jsonError(500, "Analyze failed");
  }
}

export async function GET() {
  return NextResponse.json(
    {
      // Public surface reports mock; live OpenAI is not reachable from this route.
      provider: "mock",
      ok: true,
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
