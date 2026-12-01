import {NextResponse} from "next/server";
import {TrustUnavailableError, trustSignature} from "@/lib/trust";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const body = await trustSignature();
    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
        "Access-Control-Allow-Origin": "*",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    const message = error instanceof TrustUnavailableError ? "trust-unavailable" : "trust-error";
    return NextResponse.json({error: message}, {status: 503, headers: {"Cache-Control": "no-store"}});
  }
}
