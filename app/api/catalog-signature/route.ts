import {NextResponse} from "next/server";
import {CatalogUnavailableError, catalogSignatureBytes} from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const bytes = await catalogSignatureBytes();
    return new Response(bytes, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    const message = error instanceof CatalogUnavailableError ? "catalog-unavailable" : "catalog-error";
    return NextResponse.json({error: message}, {status: 503, headers: {"Cache-Control": "no-store"}});
  }
}
