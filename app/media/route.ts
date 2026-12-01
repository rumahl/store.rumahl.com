import {NextResponse} from "next/server";

const ALLOWED_HOST = "raw.githubusercontent.com";
const ALLOWED_PREFIX = "/rumahl/apps/";
const IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"]);
const MAX_BYTES = 8 * 1024 * 1024;

export const dynamic = "force-dynamic";

function fail(status: number, message: string) {
  return NextResponse.json({error: message}, {
    status,
    headers: {"Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"},
  });
}

export async function GET(request: Request) {
  const value = new URL(request.url).searchParams.get("url");
  if (!value || value.length > 2048) return fail(400, "missing-image-url");
  let target: URL;
  try {
    target = new URL(value);
  } catch {
    return fail(400, "invalid-image-url");
  }
  if (
    target.protocol !== "https:" ||
    target.hostname !== ALLOWED_HOST ||
    target.port !== "" ||
    target.username ||
    target.password ||
    target.hash ||
    target.search ||
    !target.pathname.startsWith(ALLOWED_PREFIX)
  ) {
    return fail(400, "image-host-not-allowed");
  }
  let response: Response;
  try {
    response = await fetch(target, {
      headers: {accept: "image/avif,image/webp,image/png,image/jpeg,image/gif"},
      redirect: "manual",
      next: {revalidate: 3600},
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return fail(502, "image-upstream-unavailable");
  }
  if (!response.ok || response.status >= 300) return fail(502, "image-upstream-unavailable");
  const contentType = response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() ?? "";
  if (!IMAGE_TYPES.has(contentType)) return fail(502, "image-type-not-allowed");
  const declared = Number(response.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > MAX_BYTES) return fail(502, "image-too-large");
  const body = response.body;
  if (!body) return fail(502, "image-upstream-unavailable");
  // Stream the image and abort as soon as the limit is exceeded; never buffer
  // an unbounded upstream response just to measure it.
  const reader = body.getReader();
  let received = 0;
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const {done, value} = await reader.read();
      if (done) {
        controller.close();
        return;
      }
      received += value.byteLength;
      if (received > MAX_BYTES) {
        await reader.cancel().catch(() => {});
        controller.error(new Error("image-too-large"));
        return;
      }
      controller.enqueue(value);
    },
    cancel() {
      return reader.cancel().catch(() => {});
    },
  });
  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      ...(Number.isFinite(declared) && declared > 0 ? {"Content-Length": String(declared)} : {}),
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
